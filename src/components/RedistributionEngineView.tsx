import React, {useMemo, useState} from 'react';
import {AlertTriangle, ArrowRight, CheckCircle2, Truck} from 'lucide-react';
import {
  OptimizationPriority,
  OptimizationSummary,
  RedistributionConstraints,
} from '../types/supplyChain';
import {formatInr, formatNumber} from '../utils/redistributionEngine';

interface RedistributionEngineViewProps {
  summary: OptimizationSummary;
  constraints: RedistributionConstraints;
  onUpdateConstraints: (next: RedistributionConstraints) => void;
}

export const RedistributionEngineView: React.FC<RedistributionEngineViewProps> = ({
  summary,
  constraints,
  onUpdateConstraints,
}) => {
  const [productFilter, setProductFilter] = useState<string>('all');

  const productOptions = useMemo(() => {
    return Array.from(new Set(summary.transfers.map((t) => t.productName))).sort();
  }, [summary.transfers]);

  const visibleTransfers = useMemo(() => {
    if (productFilter === 'all') return summary.transfers;
    return summary.transfers.filter((t) => t.productName === productFilter);
  }, [summary.transfers, productFilter]);

  // Identify destinations served by multiple suppliers to highlight multi-source fulfillment
  const suppliersPerDestProduct = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tr of summary.transfers) {
      const k = `${tr.destinationDistrictId}::${tr.productName}`;
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return counts;
  }, [summary.transfers]);

  return (
    <div className="space-y-6">
      {/* Optimization Parameters Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Intelligent Redistribution &amp; Cost Optimization Engine
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Matches compatible Tamil Nadu surplus and shortage entries · Enforces surplus caps,
              demand limits, vehicle capacity, and shelf-life delivery windows
            </p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-xs text-slate-500">Estimated Savings vs Unoptimized</div>
            <div className="text-base font-semibold text-green-700">
              {formatInr(summary.estimatedCostSavingsInr)}
            </div>
          </div>
        </div>

        <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Optimization Priority
            </label>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  {id: 'lowest-cost', label: 'Lowest Cost'},
                  {id: 'expiry-first', label: 'Expiry First'},
                ] as Array<{id: OptimizationPriority; label: string}>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdateConstraints({...constraints, priority: opt.id})
                  }
                  className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    constraints.priority === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Vehicle Capacity (Units / Trip)
            </label>
            <select
              value={constraints.vehicleCapacity}
              onChange={(e) =>
                onUpdateConstraints({
                  ...constraints,
                  vehicleCapacity: Number(e.target.value),
                })
              }
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value={10}>10 units · Light Commercial Carrier</option>
              <option value={20}>20 units · Standard 20-Ton Freight Truck</option>
              <option value={35}>35 units · Heavy Multi-Axle Carrier</option>
              <option value={50}>50 units · Bulk Corridor Fleet</option>
              <option value={0}>Unconstrained (Single Batch)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Simulated Average Speed (km/h)
            </label>
            <select
              value={constraints.averageTransitSpeedKmph}
              onChange={(e) =>
                onUpdateConstraints({
                  ...constraints,
                  averageTransitSpeedKmph: Number(e.target.value),
                })
              }
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value={35}>35 km/h · Congested / Rural Feeder</option>
              <option value={45}>45 km/h · Standard State Highway (Simulated)</option>
              <option value={60}>60 km/h · Express Corridor (Simulated)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Recommended Transfer Routes */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-slate-700" />
            <h3 className="text-sm font-semibold text-slate-900">
              Recommended Optimal Transfer Corridors ({visibleTransfers.length})
            </h3>
          </div>

          <select
            aria-label="Filter transfers by product"
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          >
            <option value="all">All Compatible Products</option>
            {productOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {visibleTransfers.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No feasible redistribution routes found for the current filter or shelf-life constraints.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4">Corridor (Surplus to Shortage)</th>
                  <th className="py-2.5 px-4">Product</th>
                  <th className="py-2.5 px-4 text-right">Transfer Qty</th>
                  <th className="py-2.5 px-4 text-right">Est. Distance</th>
                  <th className="py-2.5 px-4 text-right">Est. Transit</th>
                  <th className="py-2.5 px-4 text-right">Vehicles / Load</th>
                  <th className="py-2.5 px-4">Shelf-Life Check</th>
                  <th className="py-2.5 px-4 text-right">Est. Cost (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {visibleTransfers.map((tr) => {
                  const multiCount =
                    suppliersPerDestProduct.get(
                      `${tr.destinationDistrictId}::${tr.productName}`
                    ) ?? 1;

                  return (
                    <tr key={tr.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 font-medium text-slate-900">
                          <span className="text-green-700">{tr.sourceDistrictName}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-red-700">{tr.destinationDistrictName}</span>
                        </div>
                        {multiCount > 1 && (
                          <div className="text-[11px] text-slate-500">
                            Multi-supplier fulfillment ({multiCount} sources)
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-slate-900">{tr.productName}</div>
                        <div className="text-slate-500">{tr.category}</div>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {formatNumber(tr.quantity)} {tr.unit}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        ~{tr.estimatedDistanceKm} km
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        ~{tr.estimatedTransitHours} hrs
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {tr.vehiclesRequired}{' '}
                        {tr.vehiclesRequired === 1 ? 'trip' : 'trips'} ·{' '}
                        {tr.vehicleLoadUtilizationPct}%
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        {tr.shelfLifeStatus === 'Tight Window' ? (
                          <span className="text-amber-700 font-medium">
                            Tight Window (Exp {tr.sourceExpiryDate})
                          </span>
                        ) : tr.shelfLifeStatus === 'Safe' ? (
                          <span className="text-green-700">
                            Safe (Exp {tr.sourceExpiryDate})
                          </span>
                        ) : (
                          <span className="text-slate-500">Non-Perishable</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-slate-900">
                          {formatInr(tr.estimatedCostInr)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          ₹{tr.costPerUnitInr.toFixed(1)}/{tr.unit}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Unfulfilled / Blocked Shortages */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {summary.unmetShortages.length > 0 ? (
              <AlertTriangle className="w-4 h-4 text-red-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-green-600" />
            )}
            <h3 className="text-sm font-semibold text-slate-900">
              Unfulfilled Regional Shortages ({summary.unmetShortages.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            Total Unmet: {formatNumber(summary.unfulfilledShortageQuantity)} units
          </span>
        </div>

        {summary.unmetShortages.length === 0 ? (
          <div className="p-6 text-xs text-green-800 bg-green-50/40">
            All district shortages in Tamil Nadu are fully covered by available regional surplus within shelf-life constraints.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {summary.unmetShortages.map((u) => (
              <div
                key={u.id}
                className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-medium text-slate-900">
                    {u.districtName} · {u.productName} ({u.category})
                  </div>
                  <div className="text-slate-600 mt-0.5">{u.reason}</div>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0">
                  <div className="text-red-700 font-semibold">
                    -{formatNumber(u.unfulfilledQuantity)} {u.unit} Unmet
                  </div>
                  <div className="text-slate-500">
                    {formatNumber(u.fulfilledQuantity)} / {formatNumber(u.totalShortage)}{' '}
                    {u.unit} fulfilled
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
