import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Filter,
  Search,
  RotateCcw,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Heart,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { catalogApi } from '../api/catalog';
import { Category, Product } from '../types';
import { ProductCard } from '../components/catalog/ProductCard';
import { Button, EmptyState, Modal, ProductCardSkeleton, cn } from '../components/ui';
import { useWishlist } from '../utils/wishlist';

type PricePreset = 'all' | 'under_100k' | '100k_500k' | 'above_500k';
type SortOption = 'latest' | 'price_asc' | 'price_desc' | 'name_asc';

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<{ current_page?: number; last_page?: number; total?: number }>({});
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [pricePreset, setPricePreset] = useState<PricePreset>('all');
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchParams.get('search') || '');

  const { wishlistIds } = useWishlist();

  const selectedCategory = searchParams.get('category_id')
    ? Number(searchParams.get('category_id'))
    : undefined;
  const searchQuery = searchParams.get('search') || '';
  const currentPage = searchParams.get('page') ? Number(searchParams.get('page')) : 1;

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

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
          page: currentPage,
          per_page: 16,
        });
        setProducts(res.data || []);
        setMeta(res.meta || {});
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [selectedCategory, searchQuery, currentPage]);

  const handleCategoryChange = (catId?: number) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('page');
    if (catId) {
      nextParams.set('category_id', catId.toString());
    } else {
      nextParams.delete('category_id');
    }
    setSearchParams(nextParams);
    setMobileFilterOpen(false);
  };

  const handleLocalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('page');
    if (localSearch.trim()) {
      nextParams.set('search', localSearch.trim());
    } else {
      nextParams.delete('search');
    }
    setSearchParams(nextParams);
  };

  const handlePageChange = (nextPage: number) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(nextPage));
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
    setPricePreset('all');
    setSortBy('latest');
    setWishlistOnly(false);
    setLocalSearch('');
    setMobileFilterOpen(false);
  };

  const displayedProducts = useMemo(() => {
    let list = [...products];

    if (wishlistOnly) {
      list = list.filter((p) => wishlistIds.includes(p.id));
    }

    if (pricePreset !== 'all') {
      list = list.filter((p) => {
        const price = p.min_price || p.base_price || 0;
        if (pricePreset === 'under_100k') return price < 100000;
        if (pricePreset === '100k_500k') return price >= 100000 && price <= 500000;
        if (pricePreset === 'above_500k') return price > 500000;
        return true;
      });
    }

    if (sortBy === 'price_asc') {
      list.sort(
        (a, b) => (a.min_price || a.base_price || 0) - (b.min_price || b.base_price || 0)
      );
    } else if (sortBy === 'price_desc') {
      list.sort(
        (a, b) => (b.min_price || b.base_price || 0) - (a.min_price || a.base_price || 0)
      );
    } else if (sortBy === 'name_asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [products, pricePreset, sortBy, wishlistOnly, wishlistIds]);

  const activeCategoryName = categories.find((c) => c.id === selectedCategory)?.name;
  const hasActiveFilters =
    !!selectedCategory || !!searchQuery || pricePreset !== 'all' || wishlistOnly;

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Categories */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
          <Filter className="w-4 h-4 text-brand-600" />
          <h3 className="text-sm font-bold text-ink-primary">Kategori</h3>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={() => handleCategoryChange(undefined)}
            className={cn(
              'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors',
              !selectedCategory
                ? 'bg-brand-50 text-brand-700'
                : 'text-ink-secondary hover:bg-slate-50 hover:text-ink-primary'
            )}
          >
            Semua Kategori
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between',
                selectedCategory === cat.id
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-ink-secondary hover:bg-slate-50 hover:text-ink-primary'
              )}
            >
              <span className="truncate">{cat.name}</span>
              {cat.products_count !== undefined && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                  {cat.products_count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
          <SlidersHorizontal className="w-4 h-4 text-brand-600" />
          <h3 className="text-sm font-bold text-ink-primary">Rentang Harga</h3>
        </div>

        <div className="space-y-1.5">
          {[
            { key: 'all', label: 'Semua Harga' },
            { key: 'under_100k', label: 'Di bawah Rp 100.000' },
            { key: '100k_500k', label: 'Rp 100.000 - Rp 500.000' },
            { key: 'above_500k', label: 'Di atas Rp 500.000' },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => {
                setPricePreset(opt.key as PricePreset);
                setMobileFilterOpen(false);
              }}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors',
                pricePreset === opt.key
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-ink-secondary hover:bg-slate-50 hover:text-ink-primary'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Wishlist toggle */}
      <div className="pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={() => {
            setWishlistOnly((v) => !v);
            setMobileFilterOpen(false);
          }}
          className={cn(
            'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all',
            wishlistOnly
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-surface-bg border-slate-200 text-ink-primary hover:border-rose-200'
          )}
        >
          <span className="inline-flex items-center gap-2">
            <Heart className={cn('w-4 h-4', wishlistOnly ? 'fill-rose-500 text-rose-500' : 'text-slate-400')} />
            Hanya Wishlist Saya
          </span>
          <span className="text-[11px] font-bold">{wishlistIds.length}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Interactive Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-ink-primary tracking-tight">
              Katalog Produk BeliIn
            </h1>
            <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
              Menampilkan <strong className="text-ink-primary">{displayedProducts.length}</strong> produk
              {meta.total ? ` dari total ${meta.total} produk` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Mobile Filter Trigger */}
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileFilterOpen(true)}
              leftIcon={<Filter className="w-3.5 h-3.5 text-brand-600" />}
            >
              Filter
            </Button>

            {/* Sort Select */}
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-bg border border-slate-200 text-xs">
              <span className="text-ink-secondary hidden sm:inline">Urutkan:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Urutkan produk"
                className="bg-transparent font-bold text-ink-primary focus:outline-none cursor-pointer"
              >
                <option value="latest">Terbaru</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
                <option value="name_asc">Nama A - Z</option>
              </select>
            </div>

            {/* Grid / List View Switcher */}
            <div className="inline-flex items-center p-1 rounded-xl bg-surface-bg border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Tampilan Grid"
                className={cn(
                  'p-1.5 rounded-lg transition-colors',
                  viewMode === 'grid'
                    ? 'bg-white text-brand-600 shadow-2xs'
                    : 'text-ink-secondary hover:text-ink-primary'
                )}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="Tampilan List"
                className={cn(
                  'p-1.5 rounded-lg transition-colors',
                  viewMode === 'list'
                    ? 'bg-white text-brand-600 shadow-2xs'
                    : 'text-ink-secondary hover:text-ink-primary'
                )}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Inline Catalog Search + Active Filter Chips */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <form onSubmit={handleLocalSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Saring nama atau deskripsi produk..."
              className="w-full pl-9 pr-20 py-2 text-xs rounded-xl border border-slate-200 bg-surface-bg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-all"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1 px-3 py-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-bold transition-colors"
            >
              Terapkan
            </button>
          </form>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5">
              {activeCategoryName && (
                <button
                  type="button"
                  onClick={() => handleCategoryChange(undefined)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 text-[11px] font-semibold border border-brand-200 hover:bg-brand-100"
                >
                  <span>Kategori: {activeCategoryName}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.delete('search');
                    setSearchParams(next);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-50 text-secondary-700 text-[11px] font-semibold border border-secondary-200 hover:bg-secondary-100"
                >
                  <span>&ldquo;{searchQuery}&rdquo;</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {pricePreset !== 'all' && (
                <button
                  type="button"
                  onClick={() => setPricePreset('all')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-semibold border border-amber-200"
                >
                  <span>Filter Harga Aktif</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {wishlistOnly && (
                <button
                  type="button"
                  onClick={() => setWishlistOnly(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-[11px] font-semibold border border-rose-200"
                >
                  <span>Wishlist</span>
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 sticky top-28">
            {filterPanelContent}
          </div>
        </aside>

        {/* Product Grid / List */}
        <div className="lg:col-span-3 space-y-6">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <ProductCardSkeleton key={n} />
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <EmptyState
              icon={<Search className="w-7 h-7 text-brand-600" />}
              title="Tidak ada produk yang cocok"
              description="Coba ubah kata kunci pencarian, rentang harga, atau pilih kategori lain."
              action={
                <Button variant="primary" size="md" onClick={handleResetFilters}>
                  Tampilkan Semua Produk
                </Button>
              }
            />
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              {displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} layout="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} layout="list" />
              ))}
            </div>
          )}

          {/* Pagination */}
          {meta.last_page && meta.last_page > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
                leftIcon={<ChevronLeft className="w-4 h-4" />}
              >
                Sebelumnya
              </Button>
              <span className="px-3 py-1.5 text-xs font-bold text-ink-secondary">
                Halaman {currentPage} dari {meta.last_page}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= meta.last_page}
                onClick={() => handlePageChange(currentPage + 1)}
                rightIcon={<ChevronRight className="w-4 h-4" />}
              >
                Berikutnya
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Modal */}
      <Modal
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Katalog"
        description="Sesuaikan kategori & rentang harga produk"
        size="sm"
        footer={
          <div className="flex items-center gap-2 w-full">
            <Button variant="outline" size="sm" fullWidth onClick={handleResetFilters}>
              Reset
            </Button>
            <Button variant="primary" size="sm" fullWidth onClick={() => setMobileFilterOpen(false)}>
              Terapkan
            </Button>
          </div>
        }
      >
        {filterPanelContent}
      </Modal>
    </div>
  );
};
