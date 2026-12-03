export type ProductCategory =
  | 'Agricultural Products'
  | 'Manufactured Products'
  | 'Essential Commodities';

export type MeasurementUnit = 'MT' | 'Quintals' | 'KL' | 'Units' | 'Cartons';

export type OptimizationPriority = 'lowest-cost' | 'expiry-first';

export interface TamilNaduDistrict {
  id: string;
  name: string;
  region:
    | 'Northern Coastal'
    | 'Northern Interior'
    | 'Western Industrial'
    | 'Cauvery Delta'
    | 'Central'
    | 'Southern';
  lat: number;
  lng: number;
}

export interface InventoryRecord {
  id: string;
  districtId: string;
  districtName: string;
  category: ProductCategory;
  productName: string;
  availableSupply: number;
  requiredDemand: number;
  unit: MeasurementUnit;
  expiryDate: string; // ISO YYYY-MM-DD or '' if non-perishable
  transportRatePerUnitPer100Km: number; // Simulated INR rate
}

export interface EnrichedInventoryRecord extends InventoryRecord {
  surplus: number; // max(0, Supply - Demand)
  shortage: number; // max(0, Demand - Supply)
  status: 'Surplus' | 'Shortage' | 'Balanced';
  daysToExpiry: number | null;
}

export interface RedistributionConstraints {
  vehicleCapacity: number; // Max units per vehicle trip (0 or null = unconstrained)
  priority: OptimizationPriority;
  simulationDate: string; // YYYY-MM-DD reference date
  averageTransitSpeedKmph: number; // Simulated regional transit speed
  handlingBufferHours: number; // Loading/unloading buffer
}

export interface RedistributionTransfer {
  id: string;
  productName: string;
  category: ProductCategory;
  unit: MeasurementUnit;
  sourceDistrictId: string;
  sourceDistrictName: string;
  destinationDistrictId: string;
  destinationDistrictName: string;
  quantity: number;
  estimatedDistanceKm: number;
  estimatedTransitHours: number;
  estimatedCostInr: number;
  costPerUnitInr: number;
  vehiclesRequired: number;
  vehicleLoadUtilizationPct: number;
  sourceExpiryDate: string;
  shelfLifeStatus: 'Safe' | 'Tight Window' | 'Non-Perishable';
  costSavingVsWorstInr: number;
}

export interface UnmetShortage {
  id: string;
  districtId: string;
  districtName: string;
  productName: string;
  category: ProductCategory;
  unit: MeasurementUnit;
  totalShortage: number;
  fulfilledQuantity: number;
  unfulfilledQuantity: number;
  reason: string;
}

export interface DistrictSummary {
  district: TamilNaduDistrict;
  totalSupply: number;
  totalDemand: number;
  totalSurplus: number;
  totalShortage: number;
  netPosition: 'Surplus' | 'Shortage' | 'Balanced';
  recordsCount: number;
  inboundTransfersCount: number;
  outboundTransfersCount: number;
  hasExpiringStock: boolean;
}

export interface OptimizationSummary {
  totalAvailableSupply: number;
  totalRegionalDemand: number;
  totalSurplusQuantity: number;
  totalShortageQuantity: number;
  potentialRedistributionQuantity: number;
  unfulfilledShortageQuantity: number;
  estimatedTransportExpenditureInr: number;
  baselineUnoptimizedCostInr: number;
  estimatedCostSavingsInr: number;
  surplusDistrictCount: number;
  shortageDistrictCount: number;
  balancedDistrictCount: number;
  transfers: RedistributionTransfer[];
  unmetShortages: UnmetShortage[];
  blockedByExpiryCount: number;
}
