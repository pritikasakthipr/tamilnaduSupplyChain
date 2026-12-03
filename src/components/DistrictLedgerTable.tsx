import React, {useMemo, useState} from 'react';
import {Download, Pencil, Plus, Search, Trash2} from 'lucide-react';
import {TAMIL_NADU_DISTRICTS} from '../data/tamilNaduData';
import {EnrichedInventoryRecord, ProductCategory} from '../types/supplyChain';
import {formatNumber} from '../utils/redistributionEngine';

interface DistrictLedgerTableProps {
  records: EnrichedInventoryRecord[];
  onAddNew: () => void;
  onEdit: (record: EnrichedInventoryRecord) => void;
  onDelete: (id: string) => void;
}

export const DistrictLedgerTable: React.FC<DistrictLedgerTableProps> = ({
  records,
  onAddNew,
  onEdit,
  onDelete,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Surplus' | 'Shortage' | 'Balanced'>(
    'all'
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (districtFilter !== 'all' && rec.districtId !== districtFilter) return false;
      if (categoryFilter !== 'all' && rec.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (
        q &&
        !rec.districtName.toLowerCase().includes(q) &&
        !rec.productName.toLowerCase().includes(q) &&
        !rec.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [records, searchQuery, districtFilter, categoryFilter, statusFilter]);

  const handleExportCsv = () => {
    const header = [
      'District',
      'Category',
      'Product',
      'Available Supply',
      'Required Demand',
      'Unit',
      'Surplus',
      'Shortage',
      'Status',
      'Expiry Date',
      'Transport Rate (INR/Unit/100km)',
    ];
    const rows = filteredRecords.map((r) => [
      r.districtName,
      r.category,
      r.productName,
      r.availableSupply,
      r.requiredDemand,
      r.unit,
      r.surplus,
      r.shortage,
      r.status,
      r.expiryDate || 'Non-perishable',
      r.transportRatePerUnitPer100Km,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'tamilnadu_supply_demand_simulated.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header & Controls */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            District-Wise Supply &amp; Demand Ledger
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Showing {filteredRecords.length} of {records.length} entries · Surplus = max(0, Supply − Demand) · Shortage = max(0, Demand − Supply)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Entry
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="px-5 py-3 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search district or product..."
            className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          />
        </div>

        <select
          aria-label="Filter by district"
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
        >
          <option value="all">All 15 Districts</option>
          {TAMIL_NADU_DISTRICTS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by product category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | ProductCategory)}
          className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
        >
          <option value="all">All Categories</option>
          <option value="Agricultural Products">Agricultural Products</option>
          <option value="Manufactured Products">Manufactured Products</option>
          <option value="Essential Commodities">Essential Commodities</option>
        </select>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(['all', 'Surplus', 'Shortage', 'Balanced'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === status
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status === 'all' ? 'All' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Data Grid */}
      {filteredRecords.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm font-medium text-slate-900">No matching district entries</p>
          <p className="text-xs text-slate-500 mt-1">
            Adjust your filters or add a new Tamil Nadu district product record.
          </p>
          <button
            type="button"
            onClick={onAddNew}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Log First Entry
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4">District</th>
                <th className="py-2.5 px-4">Product &amp; Category</th>
                <th className="py-2.5 px-4 text-right">Supply</th>
                <th className="py-2.5 px-4 text-right">Demand</th>
                <th className="py-2.5 px-4 text-right">Surplus / Shortage</th>
                <th className="py-2.5 px-4">Expiry Date</th>
                <th className="py-2.5 px-4 text-right">Rate (₹/100km)</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRecords.map((rec) => {
                const isExpiringSoon =
                  rec.daysToExpiry !== null && rec.daysToExpiry <= 4 && rec.surplus > 0;

                return (
                  <tr
                    key={rec.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-2.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {rec.districtName}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-medium text-slate-900">{rec.productName}</div>
                      <div className="text-slate-500">{rec.category}</div>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-800 whitespace-nowrap">
                      {formatNumber(rec.availableSupply)} {rec.unit}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-800 whitespace-nowrap">
                      {formatNumber(rec.requiredDemand)} {rec.unit}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      {rec.surplus > 0 ? (
                        <span className="text-green-700 font-semibold">
                          +{formatNumber(rec.surplus)} {rec.unit} · Surplus
                        </span>
                      ) : rec.shortage > 0 ? (
                        <span className="text-red-700 font-semibold">
                          -{formatNumber(rec.shortage)} {rec.unit} · Shortage
                        </span>
                      ) : (
                        <span className="text-slate-500">0 {rec.unit} · Balanced</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums whitespace-nowrap">
                      {rec.expiryDate ? (
                        <span
                          className={
                            isExpiringSoon ? 'text-amber-700 font-semibold' : 'text-slate-600'
                          }
                        >
                          {rec.expiryDate}
                          {rec.daysToExpiry !== null ? ` (${rec.daysToExpiry}d)` : ''}
                        </span>
                      ) : (
                        <span className="text-slate-400">Non-perishable</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      ₹{rec.transportRatePerUnitPer100Km}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(rec)}
                          aria-label={`Edit ${rec.productName} in ${rec.districtName}`}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(rec.id)}
                          aria-label={`Delete ${rec.productName} in ${rec.districtName}`}
                          className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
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
  );
};
