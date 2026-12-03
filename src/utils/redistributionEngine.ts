import {
  DistrictSummary,
  EnrichedInventoryRecord,
  InventoryRecord,
  OptimizationSummary,
  RedistributionConstraints,
  RedistributionTransfer,
  TamilNaduDistrict,
  UnmetShortage,
} from '../types/supplyChain';
import {estimateRegionalDistanceKm} from './tamilNaduGeo';

function parseDateDiffDays(targetIso: string, referenceIso: string): number | null {
  if (!targetIso) return null;
  const target = new Date(`${targetIso}T00:00:00`);
  const ref = new Date(`${referenceIso}T00:00:00`);
  if (Number.isNaN(target.getTime()) || Number.isNaN(ref.getTime())) return null;
  return Math.round((target.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24));
}

function parseHoursUntilExpiry(targetIso: string, referenceIso: string): number | null {
  if (!targetIso) return null;
  const expiryEnd = new Date(`${targetIso}T23:59:59`);
  const dispatchStart = new Date(`${referenceIso}T08:00:00`);
  if (Number.isNaN(expiryEnd.getTime()) || Number.isNaN(dispatchStart.getTime())) return null;
  return (expiryEnd.getTime() - dispatchStart.getTime()) / (1000 * 60 * 60);
}

export function enrichInventoryRecords(
  records: InventoryRecord[],
  simulationDate: string
): EnrichedInventoryRecord[] {
  return records.map((rec) => {
    const surplus = Math.max(0, rec.availableSupply - rec.requiredDemand);
    const shortage = Math.max(0, rec.requiredDemand - rec.availableSupply);
    const status: EnrichedInventoryRecord['status'] =
      surplus > 0 ? 'Surplus' : shortage > 0 ? 'Shortage' : 'Balanced';
    const daysToExpiry = parseDateDiffDays(rec.expiryDate, simulationDate);

    return {
      ...rec,
      surplus,
      shortage,
      status,
      daysToExpiry,
    };
  });
}

export function computeOptimalRedistribution(
  records: InventoryRecord[],
  districts: TamilNaduDistrict[],
  constraints: RedistributionConstraints
): OptimizationSummary {
  const enriched = enrichInventoryRecords(records, constraints.simulationDate);
  const districtMap = new Map<string, TamilNaduDistrict>(districts.map((d) => [d.id, d]));

  const totalAvailableSupply = enriched.reduce((sum, r) => sum + r.availableSupply, 0);
  const totalRegionalDemand = enriched.reduce((sum, r) => sum + r.requiredDemand, 0);
  const totalSurplusQuantity = enriched.reduce((sum, r) => sum + r.surplus, 0);
  const totalShortageQuantity = enriched.reduce((sum, r) => sum + r.shortage, 0);

  // Group records strictly by compatible product name (case-insensitive) + unit
  const productGroups = new Map<string, EnrichedInventoryRecord[]>();
  for (const rec of enriched) {
    const key = `${rec.productName.trim().toLowerCase()}::${rec.unit.trim().toLowerCase()}`;
    const existing = productGroups.get(key) ?? [];
    existing.push(rec);
    productGroups.set(key, existing);
  }

  const transfers: RedistributionTransfer[] = [];
  const unmetShortages: UnmetShortage[] = [];
  let blockedByExpiryCount = 0;
  let baselineUnoptimizedCostInr = 0;

  interface CandidateEdge {
    sourceIdx: number;
    destIdx: number;
    distanceKm: number;
    transitHours: number;
    costPerUnitInr: number;
    hoursUntilExpiry: number | null;
    shelfLifeStatus: RedistributionTransfer['shelfLifeStatus'];
  }

  for (const [, groupRecords] of productGroups) {
    const surplusLots = groupRecords
      .filter((r) => r.surplus > 0)
      .map((r) => ({record: r, remaining: r.surplus}));

    const shortageNeeds = groupRecords
      .filter((r) => r.shortage > 0)
      .map((r) => ({record: r, remaining: r.shortage, fulfilled: 0, blockedByExpiry: false}));

    if (shortageNeeds.length === 0) continue;

    if (surplusLots.length === 0) {
      for (const need of shortageNeeds) {
        unmetShortages.push({
          id: `unmet-${need.record.id}`,
          districtId: need.record.districtId,
          districtName: need.record.districtName,
          productName: need.record.productName,
          category: need.record.category,
          unit: need.record.unit,
          totalShortage: need.record.shortage,
          fulfilledQuantity: 0,
          unfulfilledQuantity: need.record.shortage,
          reason: 'No surplus districts registered in Tamil Nadu for this product.',
        });
      }
      continue;
    }

    const candidateEdges: CandidateEdge[] = [];
    let maxEdgeCostPerUnit = 0;

    for (let sIdx = 0; sIdx < surplusLots.length; sIdx++) {
      const source = surplusLots[sIdx].record;
      const sourceDistrict = districtMap.get(source.districtId);
      if (!sourceDistrict) continue;

      const hoursUntilExpiry = parseHoursUntilExpiry(source.expiryDate, constraints.simulationDate);

      for (let dIdx = 0; dIdx < shortageNeeds.length; dIdx++) {
        const dest = shortageNeeds[dIdx].record;
        if (source.districtId === dest.districtId) continue;
        const destDistrict = districtMap.get(dest.districtId);
        if (!destDistrict) continue;

        const distanceKm = estimateRegionalDistanceKm(sourceDistrict, destDistrict);
        const speed = Math.max(15, constraints.averageTransitSpeedKmph);
        const transitHours = Number(
          (distanceKm / speed + Math.max(0, constraints.handlingBufferHours)).toFixed(1)
        );
        const costPerUnitInr = Number(
          ((distanceKm / 100) * source.transportRatePerUnitPer100Km).toFixed(2)
        );

        if (costPerUnitInr > maxEdgeCostPerUnit) {
          maxEdgeCostPerUnit = costPerUnitInr;
        }

        // Enforce product shelf life & delivery constraint
        if (hoursUntilExpiry !== null && hoursUntilExpiry < transitHours) {
          shortageNeeds[dIdx].blockedByExpiry = true;
          blockedByExpiryCount++;
          continue;
        }

        const shelfLifeStatus: RedistributionTransfer['shelfLifeStatus'] =
          hoursUntilExpiry === null
            ? 'Non-Perishable'
            : hoursUntilExpiry - transitHours <= 24
              ? 'Tight Window'
              : 'Safe';

        candidateEdges.push({
          sourceIdx: sIdx,
          destIdx: dIdx,
          distanceKm,
          transitHours,
          costPerUnitInr,
          hoursUntilExpiry,
          shelfLifeStatus,
        });
      }
    }

    // Sort candidate edges according to optimization strategy
    candidateEdges.sort((a, b) => {
      if (constraints.priority === 'expiry-first') {
        const aExp = a.hoursUntilExpiry ?? Number.POSITIVE_INFINITY;
        const bExp = b.hoursUntilExpiry ?? Number.POSITIVE_INFINITY;
        if (Math.abs(aExp - bExp) > 12) {
          return aExp - bExp;
        }
      }
      if (a.costPerUnitInr !== b.costPerUnitInr) {
        return a.costPerUnitInr - b.costPerUnitInr;
      }
      return a.distanceKm - b.distanceKm;
    });

    for (const edge of candidateEdges) {
      const lot = surplusLots[edge.sourceIdx];
      const need = shortageNeeds[edge.destIdx];
      if (lot.remaining <= 0 || need.remaining <= 0) continue;

      const transferQty = Math.min(lot.remaining, need.remaining);
      if (transferQty <= 0) continue;

      lot.remaining -= transferQty;
      need.remaining -= transferQty;
      need.fulfilled += transferQty;

      const estimatedCostInr = Math.round(transferQty * edge.costPerUnitInr);
      const worstComparisonUnitCost =
        maxEdgeCostPerUnit > edge.costPerUnitInr
          ? maxEdgeCostPerUnit
          : Number((edge.costPerUnitInr * 1.25).toFixed(2));
      const unoptimizedCost = Math.round(transferQty * worstComparisonUnitCost);
      baselineUnoptimizedCostInr += unoptimizedCost;

      const capacity = constraints.vehicleCapacity > 0 ? constraints.vehicleCapacity : transferQty;
      const vehiclesRequired = Math.max(1, Math.ceil(transferQty / capacity));
      const vehicleLoadUtilizationPct = Math.min(
        100,
        Math.round((transferQty / (vehiclesRequired * capacity)) * 100)
      );

      transfers.push({
        id: `tr-${lot.record.districtId}-${need.record.districtId}-${lot.record.productName
          .toLowerCase()
          .replace(/\s+/g, '-')}-${transfers.length + 1}`,
        productName: lot.record.productName,
        category: lot.record.category,
        unit: lot.record.unit,
        sourceDistrictId: lot.record.districtId,
        sourceDistrictName: lot.record.districtName,
        destinationDistrictId: need.record.districtId,
        destinationDistrictName: need.record.districtName,
        quantity: transferQty,
        estimatedDistanceKm: edge.distanceKm,
        estimatedTransitHours: edge.transitHours,
        estimatedCostInr,
        costPerUnitInr: edge.costPerUnitInr,
        vehiclesRequired,
        vehicleLoadUtilizationPct,
        sourceExpiryDate: lot.record.expiryDate,
        shelfLifeStatus: edge.shelfLifeStatus,
        costSavingVsWorstInr: Math.max(0, unoptimizedCost - estimatedCostInr),
      });
    }

    // Record any shortages that remain unfulfilled after optimization
    for (const need of shortageNeeds) {
      if (need.remaining > 0) {
        const remainingSurplusInGroup = surplusLots.reduce((s, l) => s + l.remaining, 0);
        let reason = 'Insufficient regional surplus across Tamil Nadu districts.';
        if (remainingSurplusInGroup > 0 && need.blockedByExpiry) {
          reason =
            'Remaining surplus cannot reach destination before product expiry date.';
        } else if (need.fulfilled > 0) {
          reason = 'Partially fulfilled; total regional surplus exhausted.';
        }

        unmetShortages.push({
          id: `unmet-${need.record.id}`,
          districtId: need.record.districtId,
          districtName: need.record.districtName,
          productName: need.record.productName,
          category: need.record.category,
          unit: need.record.unit,
          totalShortage: need.record.shortage,
          fulfilledQuantity: need.fulfilled,
          unfulfilledQuantity: need.remaining,
          reason,
        });
      }
    }
  }

  const potentialRedistributionQuantity = transfers.reduce((s, t) => s + t.quantity, 0);
  const unfulfilledShortageQuantity = unmetShortages.reduce(
    (s, u) => s + u.unfulfilledQuantity,
    0
  );
  const estimatedTransportExpenditureInr = transfers.reduce(
    (s, t) => s + t.estimatedCostInr,
    0
  );
  const estimatedCostSavingsInr = Math.max(
    0,
    baselineUnoptimizedCostInr - estimatedTransportExpenditureInr
  );

  // District-level net position counts (based on districts with active records)
  const districtTotals = new Map<string, {surplus: number; shortage: number}>();
  for (const r of enriched) {
    const curr = districtTotals.get(r.districtId) ?? {surplus: 0, shortage: 0};
    curr.surplus += r.surplus;
    curr.shortage += r.shortage;
    districtTotals.set(r.districtId, curr);
  }

  let surplusDistrictCount = 0;
  let shortageDistrictCount = 0;
  let balancedDistrictCount = 0;

  for (const [, totals] of districtTotals) {
    const net = totals.surplus - totals.shortage;
    if (net > 0) surplusDistrictCount++;
    else if (net < 0) shortageDistrictCount++;
    else balancedDistrictCount++;
  }

  return {
    totalAvailableSupply,
    totalRegionalDemand,
    totalSurplusQuantity,
    totalShortageQuantity,
    potentialRedistributionQuantity,
    unfulfilledShortageQuantity,
    estimatedTransportExpenditureInr,
    baselineUnoptimizedCostInr,
    estimatedCostSavingsInr,
    surplusDistrictCount,
    shortageDistrictCount,
    balancedDistrictCount,
    transfers,
    unmetShortages,
    blockedByExpiryCount,
  };
}

export function buildDistrictSummaries(
  records: EnrichedInventoryRecord[],
  districts: TamilNaduDistrict[],
  transfers: RedistributionTransfer[]
): DistrictSummary[] {
  return districts.map((district) => {
    const districtRecords = records.filter((r) => r.districtId === district.id);
    const totalSupply = districtRecords.reduce((s, r) => s + r.availableSupply, 0);
    const totalDemand = districtRecords.reduce((s, r) => s + r.requiredDemand, 0);
    const totalSurplus = districtRecords.reduce((s, r) => s + r.surplus, 0);
    const totalShortage = districtRecords.reduce((s, r) => s + r.shortage, 0);

    const net = totalSurplus - totalShortage;
    const netPosition: DistrictSummary['netPosition'] =
      net > 0 ? 'Surplus' : net < 0 ? 'Shortage' : 'Balanced';

    const inboundTransfersCount = transfers.filter(
      (t) => t.destinationDistrictId === district.id
    ).length;
    const outboundTransfersCount = transfers.filter(
      (t) => t.sourceDistrictId === district.id
    ).length;

    const hasExpiringStock = districtRecords.some(
      (r) => r.daysToExpiry !== null && r.daysToExpiry <= 5 && r.surplus > 0
    );

    return {
      district,
      totalSupply,
      totalDemand,
      totalSurplus,
      totalShortage,
      netPosition,
      recordsCount: districtRecords.length,
      inboundTransfersCount,
      outboundTransfersCount,
      hasExpiringStock,
    };
  });
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 1,
  }).format(value);
}
