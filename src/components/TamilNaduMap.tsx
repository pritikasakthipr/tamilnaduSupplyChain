import React, {useMemo, useState} from 'react';
import {ArrowRight, Layers, MapPin, Plus, Route, X} from 'lucide-react';
import {
  DistrictSummary,
  EnrichedInventoryRecord,
  RedistributionTransfer,
} from '../types/supplyChain';
import {formatInr, formatNumber} from '../utils/redistributionEngine';
import {
  getTamilNaduBoundarySvgPath,
  MAP_VIEWBOX_HEIGHT,
  MAP_VIEWBOX_WIDTH,
  projectTamilNaduPoint,
} from '../utils/tamilNaduGeo';

interface TamilNaduMapProps {
  districtSummaries: DistrictSummary[];
  records: EnrichedInventoryRecord[];
  transfers: RedistributionTransfer[];
  selectedDistrictId: string | null;
  onSelectDistrict: (districtId: string | null) => void;
  onQuickAddForDistrict: (districtId: string) => void;
}

const LABEL_OFFSETS: Record<
  string,
  {dx: number; dy: number; anchor: 'start' | 'end' | 'middle'}
> = {
  chennai: {dx: 10, dy: -4, anchor: 'start'},
  vellore: {dx: -10, dy: -6, anchor: 'end'},
  krishnagiri: {dx: -10, dy: 4, anchor: 'end'},
  villupuram: {dx: -10, dy: -4, anchor: 'end'},
  cuddalore: {dx: 10, dy: 5, anchor: 'start'},
  salem: {dx: 9, dy: -9, anchor: 'start'},
  erode: {dx: -6, dy: -12, anchor: 'end'},
  coimbatore: {dx: -11, dy: 4, anchor: 'end'},
  tiruppur: {dx: -5, dy: 16, anchor: 'end'},
  tiruchirappalli: {dx: 10, dy: -6, anchor: 'start'},
  thanjavur: {dx: 11, dy: 5, anchor: 'start'},
  dindigul: {dx: -11, dy: 3, anchor: 'end'},
  madurai: {dx: 11, dy: 5, anchor: 'start'},
  tirunelveli: {dx: -11, dy: 4, anchor: 'end'},
  thoothukudi: {dx: 11, dy: 5, anchor: 'start'},
};

export const TamilNaduMap: React.FC<TamilNaduMapProps> = ({
  districtSummaries,
  records,
  transfers,
  selectedDistrictId,
  onSelectDistrict,
  onQuickAddForDistrict,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'Surplus' | 'Shortage'>('all');
  const [productFilter, setProductFilter] = useState<string>('all');
  const [showRoutes, setShowRoutes] = useState<boolean>(true);
  const [hoveredDistrictId, setHoveredDistrictId] = useState<string | null>(null);
  const [hoveredTransferId, setHoveredTransferId] = useState<string | null>(null);

  const boundaryPath = useMemo(() => getTamilNaduBoundarySvgPath(), []);

  const uniqueProducts = useMemo(() => {
    const names = Array.from(new Set(records.map((r) => r.productName)));
    return names.sort();
  }, [records]);

  const projectedPoints = useMemo(() => {
    const map = new Map<string, {x: number; y: number}>();
    for (const s of districtSummaries) {
      map.set(s.district.id, projectTamilNaduPoint(s.district.lat, s.district.lng));
    }
    return map;
  }, [districtSummaries]);

  const filteredTransfers = useMemo(() => {
    return transfers.filter((t) => {
      if (productFilter !== 'all' && t.productName !== productFilter) return false;
      if (
        selectedDistrictId &&
        t.sourceDistrictId !== selectedDistrictId &&
        t.destinationDistrictId !== selectedDistrictId
      ) {
        return false;
      }
      return true;
    });
  }, [transfers, productFilter, selectedDistrictId]);

  const activeDistrictId = hoveredDistrictId ?? selectedDistrictId;
  const activeSummary = useMemo(
    () => districtSummaries.find((d) => d.district.id === activeDistrictId) ?? null,
    [districtSummaries, activeDistrictId]
  );

  const activeDistrictRecords = useMemo(() => {
    if (!activeSummary) return [];
    return records.filter((r) => r.districtId === activeSummary.district.id);
  }, [records, activeSummary]);

  const activeDistrictInbound = useMemo(() => {
    if (!activeSummary) return [];
    return transfers.filter((t) => t.destinationDistrictId === activeSummary.district.id);
  }, [transfers, activeSummary]);

  const activeDistrictOutbound = useMemo(() => {
    if (!activeSummary) return [];
    return transfers.filter((t) => t.sourceDistrictId === activeSummary.district.id);
  }, [transfers, activeSummary]);

  const hoveredTransfer = useMemo(
    () => filteredTransfers.find((t) => t.id === hoveredTransferId) ?? null,
    [filteredTransfers, hoveredTransferId]
  );

  // Graticule coordinates strictly within Tamil Nadu viewBox
  const latLines = [9, 10, 11, 12, 13];
  const lngLines = [77, 78, 79, 80];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Map Toolbar */}
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-white">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-slate-900">
            Tamil Nadu Regional Supply &amp; Redistribution Map
          </h2>
          <span className="text-xs text-slate-500">
            15 districts · Simulated estimates
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['all', 'Surplus', 'Shortage'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status === 'all' ? 'All Districts' : status}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <select
              aria-label="Filter routes by product"
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="all">All Products ({transfers.length} routes)</option>
              {uniqueProducts.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setShowRoutes((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showRoutes
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Route className="w-3.5 h-3.5" />
            {showRoutes ? 'Flows Visible' : 'Flows Hidden'}
          </button>
        </div>
      </div>

      {/* Map + District Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Interactive Vector Geo-Map */}
        <div className="lg:col-span-7 relative bg-slate-50/70 border-b lg:border-b-0 lg:border-r border-slate-200 p-4 flex flex-col justify-between">
          <div className="relative w-full max-w-[540px] mx-auto">
            <svg
              viewBox={`0 0 ${MAP_VIEWBOX_WIDTH} ${MAP_VIEWBOX_HEIGHT}`}
              className="w-full h-auto select-none"
              role="img"
              aria-label="Interactive geographical map of Tamil Nadu districts showing surplus, shortage, and redistribution routes"
            >
              <defs>
                <marker
                  id="arrow-flow"
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0F766E" />
                </marker>
                <marker
                  id="arrow-flow-active"
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0F172A" />
                </marker>
              </defs>

              {/* Coordinate Graticule */}
              <g className="pointer-events-none" opacity="0.45">
                {latLines.map((lat) => {
                  const p1 = projectTamilNaduPoint(lat, 76.2);
                  const p2 = projectTamilNaduPoint(lat, 80.4);
                  return (
                    <g key={`lat-${lat}`}>
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke="#CBD5E1"
                        strokeWidth="0.75"
                        strokeDasharray="3 4"
                      />
                      <text
                        x={10}
                        y={p1.y + 3}
                        fontSize="9"
                        fill="#94A3B8"
                        className="font-mono"
                      >
                        {lat}°N
                      </text>
                    </g>
                  );
                })}
                {lngLines.map((lng) => {
                  const p1 = projectTamilNaduPoint(13.5, lng);
                  const p2 = projectTamilNaduPoint(8.0, lng);
                  return (
                    <g key={`lng-${lng}`}>
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke="#CBD5E1"
                        strokeWidth="0.75"
                        strokeDasharray="3 4"
                      />
                      <text
                        x={p1.x}
                        y={MAP_VIEWBOX_HEIGHT - 10}
                        textAnchor="middle"
                        fontSize="9"
                        fill="#94A3B8"
                        className="font-mono"
                      >
                        {lng}°E
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Tamil Nadu Exclusive State Territory */}
              <path
                d={boundaryPath}
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />

              {/* Subtle Bay of Bengal geographic label */}
              <text
                x={465}
                y={410}
                fontSize="10"
                fill="#94A3B8"
                fontStyle="italic"
                textAnchor="middle"
                className="pointer-events-none"
              >
                Bay of Bengal
              </text>
              <text
                x={392}
                y={590}
                fontSize="9"
                fill="#94A3B8"
                fontStyle="italic"
                textAnchor="middle"
                className="pointer-events-none"
              >
                Gulf of Mannar
              </text>

              {/* Redistribution Flow Arcs */}
              {showRoutes &&
                filteredTransfers.map((transfer, idx) => {
                  const from = projectedPoints.get(transfer.sourceDistrictId);
                  const to = projectedPoints.get(transfer.destinationDistrictId);
                  if (!from || !to) return null;

                  const dx = to.x - from.x;
                  const dy = to.y - from.y;
                  const dist = Math.hypot(dx, dy) || 1;
                  // Alternating curve offset slightly by route index to prevent overlapping parallel arcs
                  const offsetSign = idx % 2 === 0 ? 1 : -1;
                  const curveMag = Math.min(48, Math.max(18, dist * 0.22)) * offsetSign;
                  const cx = (from.x + to.x) / 2 - (dy / dist) * curveMag;
                  const cy = (from.y + to.y) / 2 + (dx / dist) * curveMag;

                  const d = `M ${from.x} ${from.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x} ${to.y}`;
                  const isHovered = hoveredTransferId === transfer.id;

                  return (
                    <g key={transfer.id}>
                      {/* Wider transparent hit target for easy hover */}
                      <path
                        d={d}
                        fill="none"
                        stroke="transparent"
                        strokeWidth="12"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredTransferId(transfer.id)}
                        onMouseLeave={() => setHoveredTransferId(null)}
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke={isHovered ? '#0F172A' : '#0F766E'}
                        strokeWidth={isHovered ? 2.6 : 1.5}
                        strokeOpacity={isHovered ? 0.95 : 0.65}
                        strokeDasharray="6 6"
                        className="animate-flow-dash pointer-events-none"
                        markerEnd={
                          isHovered ? 'url(#arrow-flow-active)' : 'url(#arrow-flow)'
                        }
                      />
                    </g>
                  );
                })}

              {/* District Nodes */}
              {districtSummaries.map((summary) => {
                const pt = projectedPoints.get(summary.district.id);
                if (!pt) return null;

                const matchesFilter =
                  statusFilter === 'all' || summary.netPosition === statusFilter;
                const isSelected = selectedDistrictId === summary.district.id;
                const isHovered = hoveredDistrictId === summary.district.id;

                const fillColor =
                  summary.netPosition === 'Surplus'
                    ? '#16A34A'
                    : summary.netPosition === 'Shortage'
                      ? '#DC2626'
                      : '#64748B';

                const volume = summary.totalSurplus + summary.totalShortage;
                const radius = Math.min(10.5, Math.max(6, 5.5 + Math.sqrt(volume) * 0.16));
                const offset = LABEL_OFFSETS[summary.district.id] ?? {
                  dx: 10,
                  dy: 4,
                  anchor: 'start',
                };

                return (
                  <g
                    key={summary.district.id}
                    opacity={matchesFilter ? 1 : 0.25}
                    className="cursor-pointer transition-opacity duration-150"
                    onClick={() =>
                      onSelectDistrict(isSelected ? null : summary.district.id)
                    }
                    onMouseEnter={() => setHoveredDistrictId(summary.district.id)}
                    onMouseLeave={() => setHoveredDistrictId(null)}
                  >
                    {/* Perishable alert ring */}
                    {summary.hasExpiringStock && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={radius + 4}
                        fill="none"
                        stroke="#D97706"
                        strokeWidth="1.5"
                        strokeDasharray="2 2"
                      />
                    )}

                    {/* Selected focus halo */}
                    {(isSelected || isHovered) && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={radius + 5}
                        fill={fillColor}
                        fillOpacity="0.16"
                        stroke={isSelected ? '#0F172A' : fillColor}
                        strokeWidth={isSelected ? 1.5 : 1}
                      />
                    )}

                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={radius}
                      fill={fillColor}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />

                    <text
                      x={pt.x + offset.dx}
                      y={pt.y + offset.dy}
                      textAnchor={offset.anchor}
                      fontSize={isSelected || isHovered ? '11.5' : '10.5'}
                      fontWeight={isSelected || isHovered ? '600' : '500'}
                      fill="#0F172A"
                      className="pointer-events-none"
                      style={{
                        paintOrder: 'stroke',
                        stroke: '#FFFFFF',
                        strokeWidth: '3px',
                        strokeLinejoin: 'round',
                      }}
                    >
                      {summary.district.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Hovered Route Overlay Card */}
            {hoveredTransfer && (
              <div className="mt-2 px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-xs flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-medium text-slate-900">
                  <span>{hoveredTransfer.sourceDistrictName}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-teal-700" />
                  <span>{hoveredTransfer.destinationDistrictName}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-700">{hoveredTransfer.productName}</span>
                </div>
                <div className="flex items-center gap-3 font-mono tabular-nums text-slate-600">
                  <span>
                    {formatNumber(hoveredTransfer.quantity)} {hoveredTransfer.unit}
                  </span>
                  <span>~{hoveredTransfer.estimatedDistanceKm} km</span>
                  <span className="font-semibold text-slate-900">
                    {formatInr(hoveredTransfer.estimatedCostInr)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Clean Map Legend */}
          <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-green-600 inline-block" />
                Net Surplus District
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
                Net Shortage District
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border border-dashed border-amber-600 inline-block" />
                Near-Expiry Surplus
              </span>
            </div>
            <span className="text-slate-500">
              Click any district to inspect flows
            </span>
          </div>
        </div>

        {/* Right District Inspector Panel */}
        <div className="lg:col-span-5 p-5 flex flex-col justify-between bg-white">
          {activeSummary ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{activeSummary.district.region} Tamil Nadu</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {activeSummary.district.lat.toFixed(2)}°N,{' '}
                      {activeSummary.district.lng.toFixed(2)}°E
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mt-1">
                    {activeSummary.district.name}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      activeSummary.netPosition === 'Surplus'
                        ? 'text-green-700'
                        : activeSummary.netPosition === 'Shortage'
                          ? 'text-red-700'
                          : 'text-slate-600'
                    }`}
                  >
                    {activeSummary.netPosition}
                  </span>
                  {selectedDistrictId && (
                    <button
                      type="button"
                      onClick={() => onSelectDistrict(null)}
                      aria-label="Clear district selection"
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* District Volume Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-4 border-b border-slate-200">
                <div>
                  <div className="text-xs text-slate-500">Supply</div>
                  <div className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                    {formatNumber(activeSummary.totalSupply)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Demand</div>
                  <div className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                    {formatNumber(activeSummary.totalDemand)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Surplus</div>
                  <div className="text-base font-semibold font-mono tabular-nums text-green-700 mt-0.5">
                    +{formatNumber(activeSummary.totalSurplus)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Shortage</div>
                  <div className="text-base font-semibold font-mono tabular-nums text-red-700 mt-0.5">
                    -{formatNumber(activeSummary.totalShortage)}
                  </div>
                </div>
              </div>

              {/* District Commodity Breakdown */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-xs font-semibold text-slate-700">
                    District Commodities ({activeDistrictRecords.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => onQuickAddForDistrict(activeSummary.district.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Entry
                  </button>
                </div>

                {activeDistrictRecords.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">
                    No inventory entries logged for {activeSummary.district.name}.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                    {activeDistrictRecords.map((rec) => (
                      <div
                        key={rec.id}
                        className="px-3 py-2 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate">
                            {rec.productName}
                          </div>
                          <div className="text-slate-500 truncate">
                            {rec.category}
                            {rec.expiryDate ? ` · Exp ${rec.expiryDate}` : ''}
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums shrink-0">
                          {rec.surplus > 0 ? (
                            <span className="text-green-700 font-semibold">
                              +{formatNumber(rec.surplus)} {rec.unit} Surplus
                            </span>
                          ) : rec.shortage > 0 ? (
                            <span className="text-red-700 font-semibold">
                              -{formatNumber(rec.shortage)} {rec.unit} Shortage
                            </span>
                          ) : (
                            <span className="text-slate-600">Balanced</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Active Redistribution Connections */}
              {(activeDistrictOutbound.length > 0 || activeDistrictInbound.length > 0) && (
                <div className="space-y-3">
                  {activeDistrictOutbound.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-green-800 mb-1.5">
                        Recommended Outbound Dispatches ({activeDistrictOutbound.length})
                      </h4>
                      <div className="space-y-1.5">
                        {activeDistrictOutbound.map((tr) => (
                          <div
                            key={tr.id}
                            className="flex items-center justify-between text-xs py-1.5 px-2.5 bg-slate-50 rounded-md border border-slate-200/80"
                          >
                            <span className="text-slate-800 truncate">
                              To {tr.destinationDistrictName} · {tr.productName}
                            </span>
                            <span className="font-mono tabular-nums text-slate-700 shrink-0 ml-2">
                              {formatNumber(tr.quantity)} {tr.unit} · {formatInr(tr.estimatedCostInr)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeDistrictInbound.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-red-800 mb-1.5">
                        Recommended Inbound Receipts ({activeDistrictInbound.length})
                      </h4>
                      <div className="space-y-1.5">
                        {activeDistrictInbound.map((tr) => (
                          <div
                            key={tr.id}
                            className="flex items-center justify-between text-xs py-1.5 px-2.5 bg-slate-50 rounded-md border border-slate-200/80"
                          >
                            <span className="text-slate-800 truncate">
                              From {tr.sourceDistrictName} · {tr.productName}
                            </span>
                            <span className="font-mono tabular-nums text-slate-700 shrink-0 ml-2">
                              {formatNumber(tr.quantity)} {tr.unit} · {formatInr(tr.estimatedCostInr)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col justify-between space-y-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Statewide District Overview</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Select a District on the Map
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Hover or click any of the 15 Tamil Nadu districts to inspect product-level
                  surpluses, shortages, shelf-life alerts, and optimized inbound or outbound
                  redistribution corridors.
                </p>
              </div>

              {/* Ranked Surplus & Shortage Quick List */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-green-800 mb-2">
                    Top Surplus Districts
                  </h4>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                    {districtSummaries
                      .filter((d) => d.totalSurplus > 0)
                      .sort((a, b) => b.totalSurplus - a.totalSurplus)
                      .slice(0, 4)
                      .map((d) => (
                        <button
                          key={d.district.id}
                          type="button"
                          onClick={() => onSelectDistrict(d.district.id)}
                          className="w-full px-3 py-2 flex items-center justify-between text-xs hover:bg-slate-50 transition-colors cursor-pointer text-left"
                        >
                          <span className="font-medium text-slate-900">{d.district.name}</span>
                          <span className="font-mono tabular-nums text-green-700 font-medium">
                            +{formatNumber(d.totalSurplus)} surplus
                          </span>
                        </button>
                      ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-red-800 mb-2">
                    Top Shortage Districts
                  </h4>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                    {districtSummaries
                      .filter((d) => d.totalShortage > 0)
                      .sort((a, b) => b.totalShortage - a.totalShortage)
                      .slice(0, 4)
                      .map((d) => (
                        <button
                          key={d.district.id}
                          type="button"
                          onClick={() => onSelectDistrict(d.district.id)}
                          className="w-full px-3 py-2 flex items-center justify-between text-xs hover:bg-slate-50 transition-colors cursor-pointer text-left"
                        >
                          <span className="font-medium text-slate-900">{d.district.name}</span>
                          <span className="font-mono tabular-nums text-red-700 font-medium">
                            -{formatNumber(d.totalShortage)} shortage
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
