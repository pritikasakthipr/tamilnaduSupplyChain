import React, {useEffect, useMemo, useState} from 'react';
import {Plus, RotateCcw} from 'lucide-react';
import {DashboardKpis} from './components/DashboardKpis';
import {DataManagementModal} from './components/DataManagementModal';
import {DistrictLedgerTable} from './components/DistrictLedgerTable';
import {RedistributionEngineView} from './components/RedistributionEngineView';
import {TamilNaduMap} from './components/TamilNaduMap';
import {
  INITIAL_SIMULATED_RECORDS,
  SIMULATION_REFERENCE_DATE,
  TAMIL_NADU_DISTRICTS,
} from './data/tamilNaduData';
import {
  InventoryRecord,
  ProductCategory,
  RedistributionConstraints,
} from './types/supplyChain';
import {
  buildDistrictSummaries,
  computeOptimalRedistribution,
  enrichInventoryRecords,
  formatInr,
  formatNumber,
} from './utils/redistributionEngine';

type WorkspaceTab = 'overview' | 'map' | 'ledger' | 'redistribution';

const STORAGE_KEY_RECORDS = 'tn_supply_chain_records_v1';
const STORAGE_KEY_CONSTRAINTS = 'tn_supply_chain_constraints_v1';

const DEFAULT_CONSTRAINTS: RedistributionConstraints = {
  vehicleCapacity: 20,
  priority: 'lowest-cost',
  simulationDate: SIMULATION_REFERENCE_DATE,
  averageTransitSpeedKmph: 45,
  handlingBufferHours: 2,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [categoryScope, setCategoryScope] = useState<'all' | ProductCategory>('all');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);

  const [records, setRecords] = useState<InventoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RECORDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial simulated records
    }
    return INITIAL_SIMULATED_RECORDS;
  });

  const [constraints, setConstraints] = useState<RedistributionConstraints>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONSTRAINTS);
      if (saved) {
        return {...DEFAULT_CONSTRAINTS, ...JSON.parse(saved)};
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_CONSTRAINTS;
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<InventoryRecord | null>(null);
  const [modalDefaultDistrictId, setModalDefaultDistrictId] = useState<string | null>(null);
  const [lastBackupRecords, setLastBackupRecords] = useState<InventoryRecord[] | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(records));
    } catch {
      // Ignore storage quota issues
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONSTRAINTS, JSON.stringify(constraints));
    } catch {
      // Ignore storage quota issues
    }
  }, [constraints]);

  const scopedRecords = useMemo(() => {
    if (categoryScope === 'all') return records;
    return records.filter((r) => r.category === categoryScope);
  }, [records, categoryScope]);

  const enrichedRecords = useMemo(
    () => enrichInventoryRecords(scopedRecords, constraints.simulationDate),
    [scopedRecords, constraints.simulationDate]
  );

  const optimizationSummary = useMemo(
    () =>
      computeOptimalRedistribution(
        scopedRecords,
        TAMIL_NADU_DISTRICTS,
        constraints
      ),
    [scopedRecords, constraints]
  );

  const districtSummaries = useMemo(
    () =>
      buildDistrictSummaries(
        enrichedRecords,
        TAMIL_NADU_DISTRICTS,
        optimizationSummary.transfers
      ),
    [enrichedRecords, optimizationSummary.transfers]
  );

  const handleOpenAddModal = (districtId?: string) => {
    setEditingRecord(null);
    setModalDefaultDistrictId(districtId ?? null);
    setModalOpen(true);
  };

  const handleEditRecord = (record: InventoryRecord) => {
    setEditingRecord(record);
    setModalDefaultDistrictId(record.districtId);
    setModalOpen(true);
  };

  const handleSaveRecord = (saved: InventoryRecord) => {
    setRecords((prev) => {
      const exists = prev.some((r) => r.id === saved.id);
      if (exists) {
        return prev.map((r) => (r.id === saved.id ? saved : r));
      }
      return [saved, ...prev];
    });
    setBannerMessage(
      `Saved ${saved.productName} entry for ${saved.districtName} District.`
    );
    setLastBackupRecords(null);
  };

  const handleDeleteRecord = (id: string) => {
    const target = records.find((r) => r.id === id);
    setLastBackupRecords(records);
    setRecords((prev) => prev.filter((r) => r.id !== id));
    if (target) {
      setBannerMessage(
        `Removed ${target.productName} entry from ${target.districtName}.`
      );
    }
  };

  const handleResetDemoData = () => {
    setLastBackupRecords(records);
    setRecords(INITIAL_SIMULATED_RECORDS);
    setConstraints(DEFAULT_CONSTRAINTS);
    setCategoryScope('all');
    setSelectedDistrictId(null);
    setBannerMessage('Restored 15-district Tamil Nadu simulated demonstration dataset.');
  };

  const handleUndo = () => {
    if (!lastBackupRecords) return;
    setRecords(lastBackupRecords);
    setLastBackupRecords(null);
    setBannerMessage('Previous inventory state restored.');
  };

  const navItems: Array<{id: WorkspaceTab; label: string}> = [
    {id: 'overview', label: 'Overview'},
    {id: 'map', label: 'Tamil Nadu Map'},
    {id: 'ledger', label: 'District Ledger'},
    {id: 'redistribution', label: 'Redistribution'},
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('overview');
            }}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            TN Supply Chain
          </a>

          <nav
            aria-label="Primary Workspace Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  activeTab === item.id
                    ? 'text-slate-900 border-slate-900'
                    : 'text-slate-500 border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleOpenAddModal(selectedDistrictId ?? undefined)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Entry
            </button>
          </div>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="md:hidden border-t border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Application Header & Simulated Data Disclosure */}
        <section className="bg-white border border-slate-200 rounded-xl px-5 py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="max-w-3xl">
            <div className="text-xs font-medium text-teal-800">
              Tamil Nadu Exclusive Regional Network · 15 Demonstration Districts
            </div>
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 mt-1 text-balance">
              TAMILNADU SUPPLY CHAIN INTELLIGENCE
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Regional Demand-Supply Gap Analysis and Intelligent Resource Redistribution System
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Simulated Demonstration Data Notice: All supply, demand, inventory, freight rates,
              and inter-district distances (estimated via regional corridor geometry, not live road
              routing) are simulated for planning demonstration and do not represent official
              government or market statistics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <select
              aria-label="Filter dashboard by product category"
              value={categoryScope}
              onChange={(e) =>
                setCategoryScope(e.target.value as 'all' | ProductCategory)
              }
              className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="all">All Categories</option>
              <option value="Agricultural Products">Agricultural Products</option>
              <option value="Manufactured Products">Manufactured Products</option>
              <option value="Essential Commodities">Essential Commodities</option>
            </select>

            <button
              type="button"
              onClick={handleResetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          </div>
        </section>

        {/* Action Feedback Banner with Undo */}
        {bannerMessage && (
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex items-center justify-between gap-4 text-xs">
            <span className="text-slate-700">{bannerMessage}</span>
            <div className="flex items-center gap-3 shrink-0">
              {lastBackupRecords && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="font-semibold text-teal-800 hover:text-teal-950 cursor-pointer"
                >
                  Undo
                </button>
              )}
              <button
                type="button"
                onClick={() => setBannerMessage('')}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* 8-Metric Tamil Nadu Supply & Demand Dashboard */}
        <DashboardKpis
          summary={optimizationSummary}
          totalDistrictsCount={TAMIL_NADU_DISTRICTS.length}
        />

        {/* Workspace Views */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <TamilNaduMap
              districtSummaries={districtSummaries}
              records={enrichedRecords}
              transfers={optimizationSummary.transfers}
              selectedDistrictId={selectedDistrictId}
              onSelectDistrict={setSelectedDistrictId}
              onQuickAddForDistrict={(dId) => handleOpenAddModal(dId)}
            />

            {/* Overview Bottom Split: Top Optimal Transfers + District Gap Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Priority Redistribution Corridors
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Most economical feasible routes matching surplus to shortage
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('redistribution')}
                    className="text-xs font-medium text-teal-800 hover:text-teal-950 cursor-pointer whitespace-nowrap"
                  >
                    Open Engine ({optimizationSummary.transfers.length})
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {optimizationSummary.transfers.slice(0, 6).map((tr) => (
                    <div
                      key={tr.id}
                      className="px-5 py-3 flex items-center justify-between gap-4 text-xs hover:bg-slate-50/70"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate">
                          <span className="text-green-700">{tr.sourceDistrictName}</span>
                          {' → '}
                          <span className="text-red-700">{tr.destinationDistrictName}</span>
                          {' · '}
                          {tr.productName}
                        </div>
                        <div className="text-slate-500 mt-0.5">
                          ~{tr.estimatedDistanceKm} km est. · {tr.vehiclesRequired}{' '}
                          {tr.vehiclesRequired === 1 ? 'vehicle' : 'vehicles'} ·{' '}
                          {tr.shelfLifeStatus}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="font-semibold text-slate-900">
                          {formatNumber(tr.quantity)} {tr.unit}
                        </div>
                        <div className="text-slate-500">{formatInr(tr.estimatedCostInr)}</div>
                      </div>
                    </div>
                  ))}
                  {optimizationSummary.transfers.length === 0 && (
                    <div className="p-6 text-xs text-slate-500">
                      No feasible transfers under current filters.
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Unfulfilled Shortages &amp; Constraints
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Deficits exceeding regional supply or shelf-life limits
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ledger')}
                    className="text-xs font-medium text-teal-800 hover:text-teal-950 cursor-pointer whitespace-nowrap"
                  >
                    Manage Data
                  </button>
                </div>

                {optimizationSummary.unmetShortages.length === 0 ? (
                  <div className="p-6 text-xs text-green-800">
                    All shortages in the active scope are fully matched by regional surplus.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {optimizationSummary.unmetShortages.slice(0, 5).map((u) => (
                      <div key={u.id} className="px-5 py-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-slate-900">
                            {u.districtName} · {u.productName}
                          </span>
                          <span className="font-mono tabular-nums font-semibold text-red-700">
                            -{formatNumber(u.unfulfilledQuantity)} {u.unit}
                          </span>
                        </div>
                        <div className="text-slate-500 mt-0.5">{u.reason}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <TamilNaduMap
            districtSummaries={districtSummaries}
            records={enrichedRecords}
            transfers={optimizationSummary.transfers}
            selectedDistrictId={selectedDistrictId}
            onSelectDistrict={setSelectedDistrictId}
            onQuickAddForDistrict={(dId) => handleOpenAddModal(dId)}
          />
        )}

        {activeTab === 'ledger' && (
          <DistrictLedgerTable
            records={enrichedRecords}
            onAddNew={() => handleOpenAddModal(selectedDistrictId ?? undefined)}
            onEdit={handleEditRecord}
            onDelete={handleDeleteRecord}
          />
        )}

        {activeTab === 'redistribution' && (
          <RedistributionEngineView
            summary={optimizationSummary}
            constraints={constraints}
            onUpdateConstraints={setConstraints}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Tamil Nadu Supply Chain Intelligence · Focused exclusively on Tamil Nadu districts
          </span>
          <span>
            All quantities, costs, and corridor distances are simulated demonstration figures
          </span>
        </div>
      </footer>

      <DataManagementModal
        isOpen={modalOpen}
        editingRecord={editingRecord}
        defaultDistrictId={modalDefaultDistrictId}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveRecord}
      />
    </div>
  );
}
