import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, RotateCcw, X } from 'lucide-react';
import { catalogApi } from '../api/catalog';
import { Category, Product } from '../types';
import { ProductCard } from '../components/catalog/ProductCard';
import { CatalogFilterSidebar } from '../components/catalog/CatalogFilterSidebar';
import {
  CatalogFilters,
  PAYMENT_METHOD_OPTIONS,
  PROMO_PROGRAM_OPTIONS,
  SHIPPING_OPTION_LIST,
} from '../components/catalog/catalogFilterOptions';
import { formatRupiah } from '../utils/formatters';

function parseListParam(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

function getOptionLabel(options: { value: string; label: string }[], value: string): string {
  return options.find((opt) => opt.value === value)?.label ?? value;
}

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category_id')
    ? Number(searchParams.get('category_id'))
    : undefined;
  const searchQuery = searchParams.get('search') || '';

  const appliedFilters: CatalogFilters = useMemo(
    () => ({
      isLocal: searchParams.get('is_local') === '1',
      locations: parseListParam(searchParams.get('locations')),
      paymentMethods: parseListParam(searchParams.get('payment_methods')),
      shippingOptions: parseListParam(searchParams.get('shipping_options')),
      promoPrograms: parseListParam(searchParams.get('promo_programs')),
      minPrice: searchParams.get('min_price') || '',
      maxPrice: searchParams.get('max_price') || '',
    }),
    [searchParams]
  );

  const hasActiveFilters = Boolean(
    selectedCategory ||
      searchQuery ||
      appliedFilters.isLocal ||
      appliedFilters.locations.length > 0 ||
      appliedFilters.paymentMethods.length > 0 ||
      appliedFilters.shippingOptions.length > 0 ||
      appliedFilters.promoPrograms.length > 0 ||
      appliedFilters.minPrice ||
      appliedFilters.maxPrice
  );

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await catalogApi.getCategories();
        setCategories(res.data || []);
      } catch (err) {
        console.error(err);
      }
    }
    fetchCategories();
  }, []);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const res = await catalogApi.getProducts({
          category_id: selectedCategory,
          search: searchQuery || undefined,
          is_local: appliedFilters.isLocal || undefined,
          locations: appliedFilters.locations.length ? appliedFilters.locations : undefined,
          payment_methods: appliedFilters.paymentMethods.length
            ? appliedFilters.paymentMethods
            : undefined,
          shipping_options: appliedFilters.shippingOptions.length
            ? appliedFilters.shippingOptions
            : undefined,
          promo_programs: appliedFilters.promoPrograms.length
            ? appliedFilters.promoPrograms
            : undefined,
          min_price: appliedFilters.minPrice ? Number(appliedFilters.minPrice) : undefined,
          max_price: appliedFilters.maxPrice ? Number(appliedFilters.maxPrice) : undefined,
        });
        setProducts(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [selectedCategory, searchQuery, appliedFilters]);

  const handleCategoryChange = (catId?: number) => {
    const nextParams = new URLSearchParams(searchParams);
    if (catId) {
      nextParams.set('category_id', catId.toString());
    } else {
      nextParams.delete('category_id');
    }
    setSearchParams(nextParams);
  };

  const handleApplyFilters = (filters: CatalogFilters) => {
    const nextParams = new URLSearchParams(searchParams);

    const setOrDelete = (key: string, value?: string) => {
      if (value) {
        nextParams.set(key, value);
      } else {
        nextParams.delete(key);
      }
    };

    setOrDelete('is_local', filters.isLocal ? '1' : undefined);
    setOrDelete('locations', filters.locations.length ? filters.locations.join(',') : undefined);
    setOrDelete(
      'payment_methods',
      filters.paymentMethods.length ? filters.paymentMethods.join(',') : undefined
    );
    setOrDelete(
      'shipping_options',
      filters.shippingOptions.length ? filters.shippingOptions.join(',') : undefined
    );
    setOrDelete(
      'promo_programs',
      filters.promoPrograms.length ? filters.promoPrograms.join(',') : undefined
    );
    setOrDelete('min_price', filters.minPrice || undefined);
    setOrDelete('max_price', filters.maxPrice || undefined);

    setSearchParams(nextParams);
  };

  const handleRemoveFilterChip = (updater: (prev: CatalogFilters) => CatalogFilters) => {
    handleApplyFilters(updater(appliedFilters));
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const activeFilterChips: { key: string; label: string; onRemove: () => void }[] = [
    ...(appliedFilters.isLocal
      ? [
          {
            key: 'local',
            label: 'Lokal',
            onRemove: () =>
              handleRemoveFilterChip((prev) => ({ ...prev, isLocal: false })),
          },
        ]
      : []),
    ...appliedFilters.locations.map((city) => ({
      key: `loc-${city}`,
      label: `Lokasi: ${city}`,
      onRemove: () =>
        handleRemoveFilterChip((prev) => ({
          ...prev,
          locations: prev.locations.filter((item) => item !== city),
        })),
    })),
    ...appliedFilters.paymentMethods.map((method) => ({
      key: `pay-${method}`,
      label: getOptionLabel(PAYMENT_METHOD_OPTIONS, method),
      onRemove: () =>
        handleRemoveFilterChip((prev) => ({
          ...prev,
          paymentMethods: prev.paymentMethods.filter((item) => item !== method),
        })),
    })),
    ...appliedFilters.shippingOptions.map((option) => ({
      key: `ship-${option}`,
      label: `Pengiriman: ${getOptionLabel(SHIPPING_OPTION_LIST, option)}`,
      onRemove: () =>
        handleRemoveFilterChip((prev) => ({
          ...prev,
          shippingOptions: prev.shippingOptions.filter((item) => item !== option),
        })),
    })),
    ...appliedFilters.promoPrograms.map((promo) => ({
      key: `promo-${promo}`,
      label: getOptionLabel(PROMO_PROGRAM_OPTIONS, promo),
      onRemove: () =>
        handleRemoveFilterChip((prev) => ({
          ...prev,
          promoPrograms: prev.promoPrograms.filter((item) => item !== promo),
        })),
    })),
    ...(appliedFilters.minPrice || appliedFilters.maxPrice
      ? [
          {
            key: 'price-range',
            label: `Harga: ${
              appliedFilters.minPrice ? formatRupiah(Number(appliedFilters.minPrice)) : 'Rp 0'
            } — ${
              appliedFilters.maxPrice ? formatRupiah(Number(appliedFilters.maxPrice)) : 'Maks'
            }`,
            onRemove: () =>
              handleRemoveFilterChip((prev) => ({
                ...prev,
                minPrice: '',
                maxPrice: '',
              })),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Katalog Produk BeliIn</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Menampilkan {products.length} produk pilihan berkualitas
            {searchQuery ? ` untuk "${searchQuery}"` : ''}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filter
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 space-y-6">
          <CatalogFilterSidebar
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
            appliedFilters={appliedFilters}
            onApplyFilters={handleApplyFilters}
          />
        </div>

        {/* Product Grid */}
        <div className="lg:col-span-3 space-y-4">
          {activeFilterChips.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 mr-1">Filter Aktif:</span>
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 text-[11px] font-semibold transition-colors"
                >
                  <span>{chip.label}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-slate-200 p-4 h-72 animate-pulse space-y-4"
                >
                  <div className="w-full h-40 bg-slate-200 rounded-xl"></div>
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <Search className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">Tidak ada produk yang cocok</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Coba ubah kata kunci pencarian, pilih kategori lain, atau sesuaikan filter Anda.
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors"
              >
                Tampilkan Semua Produk
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
