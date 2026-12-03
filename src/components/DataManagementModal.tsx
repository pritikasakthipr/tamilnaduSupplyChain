import React, {useEffect, useState} from 'react';
import {X} from 'lucide-react';
import {
  PRODUCT_CATALOG_BY_CATEGORY,
  SIMULATION_REFERENCE_DATE,
  TAMIL_NADU_DISTRICTS,
} from '../data/tamilNaduData';
import {
  InventoryRecord,
  MeasurementUnit,
  ProductCategory,
} from '../types/supplyChain';
import {formatNumber} from '../utils/redistributionEngine';

interface DataManagementModalProps {
  isOpen: boolean;
  editingRecord: InventoryRecord | null;
  defaultDistrictId?: string | null;
  onClose: () => void;
  onSave: (record: InventoryRecord) => void;
}

const CATEGORIES: ProductCategory[] = [
  'Agricultural Products',
  'Manufactured Products',
  'Essential Commodities',
];

const UNITS: MeasurementUnit[] = ['MT', 'Quintals', 'KL', 'Units', 'Cartons'];

export const DataManagementModal: React.FC<DataManagementModalProps> = ({
  isOpen,
  editingRecord,
  defaultDistrictId,
  onClose,
  onSave,
}) => {
  const [districtId, setDistrictId] = useState<string>('chennai');
  const [category, setCategory] = useState<ProductCategory>('Agricultural Products');
  const [productName, setProductName] = useState<string>('Samba Rice');
  const [availableSupply, setAvailableSupply] = useState<string>('150');
  const [requiredDemand, setRequiredDemand] = useState<string>('100');
  const [unit, setUnit] = useState<MeasurementUnit>('MT');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [transportRate, setTransportRate] = useState<string>('18');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');

    if (editingRecord) {
      setDistrictId(editingRecord.districtId);
      setCategory(editingRecord.category);
      setProductName(editingRecord.productName);
      setAvailableSupply(String(editingRecord.availableSupply));
      setRequiredDemand(String(editingRecord.requiredDemand));
      setUnit(editingRecord.unit);
      setExpiryDate(editingRecord.expiryDate);
      setTransportRate(String(editingRecord.transportRatePerUnitPer100Km));
    } else {
      setDistrictId(defaultDistrictId || 'chennai');
      setCategory('Agricultural Products');
      const firstProd = PRODUCT_CATALOG_BY_CATEGORY['Agricultural Products'][0];
      setProductName(firstProd.name);
      setAvailableSupply('180');
      setRequiredDemand('95');
      setUnit(firstProd.defaultUnit);
      setExpiryDate('2027-04-01');
      setTransportRate(String(firstProd.defaultRate));
    }
  }, [isOpen, editingRecord, defaultDistrictId]);

  if (!isOpen) return null;

  const catalogOptions = PRODUCT_CATALOG_BY_CATEGORY[category];
  const supplyNum = Math.max(0, Number(availableSupply) || 0);
  const demandNum = Math.max(0, Number(requiredDemand) || 0);
  const previewSurplus = Math.max(0, supplyNum - demandNum);
  const previewShortage = Math.max(0, demandNum - supplyNum);

  const handleCategoryChange = (nextCategory: ProductCategory) => {
    setCategory(nextCategory);
    if (!editingRecord) {
      const first = PRODUCT_CATALOG_BY_CATEGORY[nextCategory][0];
      setProductName(first.name);
      setUnit(first.defaultUnit);
      setTransportRate(String(first.defaultRate));
      if (first.perishableDays !== null) {
        const dt = new Date(`${SIMULATION_REFERENCE_DATE}T00:00:00`);
        dt.setDate(dt.getDate() + first.perishableDays);
        setExpiryDate(dt.toISOString().slice(0, 10));
      } else {
        setExpiryDate('');
      }
    }
  };

  const handlePresetProductSelect = (presetName: string) => {
    setProductName(presetName);
    const match = catalogOptions.find((p) => p.name === presetName);
    if (match) {
      setUnit(match.defaultUnit);
      setTransportRate(String(match.defaultRate));
      if (match.perishableDays !== null) {
        const dt = new Date(`${SIMULATION_REFERENCE_DATE}T00:00:00`);
        dt.setDate(dt.getDate() + match.perishableDays);
        setExpiryDate(dt.toISOString().slice(0, 10));
      } else {
        setExpiryDate('');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedProduct = productName.trim();
    if (!trimmedProduct) {
      setErrorMsg('Please enter a product name.');
      return;
    }
    if (Number.isNaN(Number(availableSupply)) || Number(availableSupply) < 0) {
      setErrorMsg('Available supply must be 0 or greater.');
      return;
    }
    if (Number.isNaN(Number(requiredDemand)) || Number(requiredDemand) < 0) {
      setErrorMsg('Required demand must be 0 or greater.');
      return;
    }
    const rateVal = Number(transportRate);
    if (Number.isNaN(rateVal) || rateVal <= 0) {
      setErrorMsg('Transportation rate must be greater than 0.');
      return;
    }

    const district = TAMIL_NADU_DISTRICTS.find((d) => d.id === districtId);
    if (!district) {
      setErrorMsg('Please select a valid Tamil Nadu district.');
      return;
    }

    onSave({
      id: editingRecord?.id ?? `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      districtId: district.id,
      districtName: district.name,
      category,
      productName: trimmedProduct,
      availableSupply: Number(availableSupply),
      requiredDemand: Number(requiredDemand),
      unit,
      expiryDate: expiryDate.trim(),
      transportRatePerUnitPer100Km: rateVal,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl overflow-hidden shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="modal-title" className="text-base font-semibold text-slate-900">
              {editingRecord ? 'Edit District Inventory Entry' : 'Add District Supply & Demand'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tamil Nadu district resource entry · Surplus and shortage compute automatically
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="px-3 py-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tamil Nadu District
              </label>
              <select
                value={districtId}
                onChange={(e) => setDistrictId(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              >
                {TAMIL_NADU_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.region})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Product Category
              </label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Product Name
              </label>
              <input
                type="text"
                list="tn-product-suggestions"
                value={productName}
                onChange={(e) => handlePresetProductSelect(e.target.value)}
                placeholder="e.g. Samba Rice"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
              <datalist id="tn-product-suggestions">
                {catalogOptions.map((item) => (
                  <option key={item.name} value={item.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Measurement Unit
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as MeasurementUnit)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Available Supply ({unit})
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={availableSupply}
                onChange={(e) => setAvailableSupply(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Required Demand ({unit})
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={requiredDemand}
                onChange={(e) => setRequiredDemand(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Expiry Date (Optional / If Perishable)
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Transport Rate (₹ / {unit} / 100 km)
              </label>
              <input
                type="number"
                min="1"
                step="any"
                value={transportRate}
                onChange={(e) => setTransportRate(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>
          </div>

          {/* Live Surplus / Shortage Calculation Preview */}
          <div className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
            <span className="text-slate-600">Calculated District Balance</span>
            <span className="font-mono tabular-nums font-semibold">
              {previewSurplus > 0 ? (
                <span className="text-green-700">
                  +{formatNumber(previewSurplus)} {unit} Surplus
                </span>
              ) : previewShortage > 0 ? (
                <span className="text-red-700">
                  -{formatNumber(previewShortage)} {unit} Shortage
                </span>
              ) : (
                <span className="text-slate-700">0 {unit} Balanced</span>
              )}
            </span>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              {editingRecord ? 'Update Entry' : 'Save District Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
