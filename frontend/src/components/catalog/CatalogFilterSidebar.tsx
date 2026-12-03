import React, { useState, useEffect, useMemo } from 'react';
import { Filter, Search, ChevronRight } from 'lucide-react';
import { Category } from '../../types';
import {
  CatalogFilters,
  DEFAULT_POPULAR_CITIES,
  FilterOption,
  PAYMENT_METHOD_OPTIONS,
  PROMO_PROGRAM_OPTIONS,
  SHIPPING_OPTION_LIST,
} from './catalogFilterOptions';
import { LocationSearchModal } from './LocationSearchModal';

interface CatalogFilterSidebarProps {
  categories: Category[];
  selectedCategory?: number;
  onCategoryChange: (catId?: number) => void;
  appliedFilters: CatalogFilters;
  onApplyFilters: (filters: CatalogFilters) => void;
}

interface CheckboxFilterGroupProps {
  title: string;
  options: FilterOption[];
  selectedValues: string[];
  onToggle: (value: string) => void;
}

const CheckboxFilterGroup: React.FC<CheckboxFilterGroupProps> = ({
  title,
  options,
  selectedValues,
  onToggle,
}) => (
  <div className="pt-4 border-t border-slate-100 space-y-2.5">
    <h4 className="text-xs font-bold text-slate-800">{title}</h4>
    <div className="space-y-1.5">
      {options.map((opt) => (
        <label
          key={opt.value}
          className="flex items-center gap-2.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer py-0.5"
        >
          <input
            type="checkbox"
            checked={selectedValues.includes(opt.value)}
            onChange={() => onToggle(opt.value)}
            className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
          />
          <span>{opt.label}</span>
        </label>
      ))}
    </div>
  </div>
);

export const CatalogFilterSidebar: React.FC<CatalogFilterSidebarProps> = ({
  categories,
  selectedCategory,
  onCategoryChange,
  appliedFilters,
  onApplyFilters,
}) => {
  const [draftFilters, setDraftFilters] = useState<CatalogFilters>(appliedFilters);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);

  useEffect(() => {
    setDraftFilters(appliedFilters);
    setPriceError(null);
  }, [appliedFilters]);

  const displayedCities = useMemo(() => {
    const extraSelectedCities = draftFilters.locations.filter(
      (city) => !DEFAULT_POPULAR_CITIES.includes(city)
    );
    return [...DEFAULT_POPULAR_CITIES, ...extraSelectedCities];
  }, [draftFilters.locations]);

  const toggleArrayValue = (
    field: 'locations' | 'paymentMethods' | 'shippingOptions' | 'promoPrograms',
    value: string
  ) => {
    setDraftFilters((prev) => {
      const current = prev[field];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [field]: next };
    });
  };

  const handlePriceChange = (field: 'minPrice' | 'maxPrice', rawValue: string) => {
    const sanitized = rawValue.replace(/[^\d]/g, '');
    setPriceError(null);
    setDraftFilters((prev) => ({ ...prev, [field]: sanitized }));
  };

  const handleSubmitFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const min = draftFilters.minPrice ? Number(draftFilters.minPrice) : undefined;
    const max = draftFilters.maxPrice ? Number(draftFilters.maxPrice) : undefined;

    if (min !== undefined && max !== undefined && min > max) {
      setPriceError('Harga minimum tidak boleh lebih besar dari harga maksimum.');
      return;
    }

    setPriceError(null);
    onApplyFilters(draftFilters);
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Filter className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-800">Kategori &amp; Filter</h3>
        </div>

        {/* Kategori */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-800">Kategori</h4>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => onCategoryChange(undefined)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                !selectedCategory
                  ? 'bg-blue-50 text-blue-700 font-bold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Semua Kategori
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => onCategoryChange(cat.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
                  selectedCategory === cat.id
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmitFilters} className="space-y-4">
          {/* Lokal */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <h4 className="text-xs font-bold text-slate-800">Lokal</h4>
            <label className="flex items-center gap-2.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer py-0.5">
              <input
                type="checkbox"
                checked={draftFilters.isLocal}
                onChange={(e) =>
                  setDraftFilters((prev) => ({ ...prev, isLocal: e.target.checked }))
                }
                className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
              />
              <span>Lokal</span>
            </label>
          </div>

          {/* Lokasi */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <h4 className="text-xs font-bold text-slate-800">Lokasi</h4>
            <div className="space-y-1.5">
              {displayedCities.map((city) => (
                <label
                  key={city}
                  className="flex items-center gap-2.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer py-0.5"
                >
                  <input
                    type="checkbox"
                    checked={draftFilters.locations.includes(city)}
                    onChange={() => toggleArrayValue('locations', city)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
                  />
                  <span>{city}</span>
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline py-0.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Lainnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Metode pembayaran */}
          <CheckboxFilterGroup
            title="Metode pembayaran"
            options={PAYMENT_METHOD_OPTIONS}
            selectedValues={draftFilters.paymentMethods}
            onToggle={(val) => toggleArrayValue('paymentMethods', val)}
          />

          {/* Opsi pengiriman */}
          <CheckboxFilterGroup
            title="Opsi pengiriman"
            options={SHIPPING_OPTION_LIST}
            selectedValues={draftFilters.shippingOptions}
            onToggle={(val) => toggleArrayValue('shippingOptions', val)}
          />

          {/* Program Promo */}
          <CheckboxFilterGroup
            title="Program Promo"
            options={PROMO_PROGRAM_OPTIONS}
            selectedValues={draftFilters.promoPrograms}
            onToggle={(val) => toggleArrayValue('promoPrograms', val)}
          />

          {/* Batas Harga */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <h4 className="text-xs font-bold text-slate-800">Batas Harga</h4>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-400">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Harga minimum"
                  value={draftFilters.minPrice}
                  onChange={(e) => handlePriceChange('minPrice', e.target.value)}
                  placeholder="Min"
                  className="w-full pl-8 pr-2 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <span className="text-xs text-slate-400 font-semibold shrink-0">—</span>
              <div className="relative flex-1 min-w-0">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-400">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Harga maksimum"
                  value={draftFilters.maxPrice}
                  onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
                  placeholder="Maks"
                  className="w-full pl-8 pr-2 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            {priceError && (
              <p className="text-[11px] text-rose-600 font-medium">{priceError}</p>
            )}
          </div>

          {/* Pakai Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-sm transition-colors"
            >
              Pakai
            </button>
          </div>
        </form>
      </div>

      <LocationSearchModal
        isOpen={isLocationModalOpen}
        selectedLocations={draftFilters.locations}
        onClose={() => setIsLocationModalOpen(false)}
        onConfirm={(locations) =>
          setDraftFilters((prev) => ({ ...prev, locations }))
        }
      />
    </>
  );
};
