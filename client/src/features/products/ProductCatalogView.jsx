import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { useGetProductsQuery } from './productsApiSlice';
import { ProductCard, ProductCardSkeleton } from './ProductCard';

const CATEGORIES = ['all', 'electronics', 'audio', 'wearables', 'accessories', 'furniture'];

const SORT_OPTIONS = [
  { label: 'Newest Arrivals', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Highest Rated', value: '-ratingsAverage' },
];

export function ProductCatalogView() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Derive URL-synchronized filter state (Single Source of Truth)
  const currentCategory = searchParams.get('category') || 'all';
  const currentSort = searchParams.get('sort') || '-createdAt';
  const currentPage = Number(searchParams.get('page')) || 1;
  const urlMaxPrice = searchParams.get('maxPrice') || '1000';
  const urlSearch = searchParams.get('search') || '';

  // Local immediate input buffers for 0ms UI responsiveness
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);

  const [priceInput, setPriceInput] = useState(urlMaxPrice);
  const [prevUrlMaxPrice, setPrevUrlMaxPrice] = useState(urlMaxPrice);

  // Sync local buffers during render when URL changes externally (Back/Forward/Reset)
  // Avoids cascading renders from synchronous setState inside useEffect
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }

  if (urlMaxPrice !== prevUrlMaxPrice) {
    setPrevUrlMaxPrice(urlMaxPrice);
    setPriceInput(urlMaxPrice);
  }

  const debouncedSearch = useDebounce(searchInput, 350);
  const debouncedPrice = useDebounce(priceInput, 300);

  // Sync debounced search to URL without polluting history
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed === urlSearch) return;

    const next = new URLSearchParams(searchParams);
    if (trimmed) {
      next.set('search', trimmed);
    } else {
      next.delete('search');
    }
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, urlSearch, searchParams, setSearchParams]);

  // Sync debounced price slider to URL without polluting history
  useEffect(() => {
    if (debouncedPrice === urlMaxPrice) return;

    const next = new URLSearchParams(searchParams);
    if (debouncedPrice === '1000') {
      next.delete('maxPrice');
    } else {
      next.set('maxPrice', debouncedPrice);
    }
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  }, [debouncedPrice, urlMaxPrice, searchParams, setSearchParams]);

  const updateFilterParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') {
      next.set('page', '1');
    }
    setSearchParams(next, { replace: key !== 'page' && key !== 'category' });
  };

  const resetAllFilters = () => {
    setSearchInput('');
    setPriceInput('1000');
    setSearchParams({}, { replace: true });
  };

  const { data, isLoading, isFetching, isError, error } = useGetProductsQuery({
    page: currentPage,
    limit: 9,
    category: currentCategory,
    sort: currentSort,
    search: urlSearch,
    maxPrice: urlMaxPrice,
  });

  const products = data?.data?.products || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, totalResults: 0 };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Filter & Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Debounced Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products by name or description..."
              aria-label="Search products"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-sm text-slate-100 placeholder:text-slate-500"
            />
          </div>

          {/* Debounced Max Price Range Slider */}
          <div className="md:col-span-4 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400 flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
                Max Price
              </span>
              <span className="font-semibold text-emerald-400">${priceInput}</span>
            </div>
            <input
              type="range"
              min="50"
              max="1000"
              step="25"
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              aria-label="Maximum price filter"
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-3">
            <select
              value={currentSort}
              onChange={(e) => updateFilterParam('sort', e.target.value)}
              aria-label="Sort products"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-sm text-slate-100 cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const isActive = currentCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => updateFilterParam('category', category)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-100 border border-slate-800'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>
      </div>

      {/* Results Metadata Header */}
      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>
          Showing <strong className="text-slate-200">{products.length}</strong> of{' '}
          <strong className="text-slate-200">{pagination.totalResults}</strong> products
        </span>
        {isFetching && !isLoading && (
          <span className="text-xs text-emerald-400 animate-pulse">Updating catalog...</span>
        )}
      </div>

      {/* Error State */}
      {isError && (
        <div className="p-6 rounded-xl bg-rose-950/30 border border-rose-500/40 text-rose-300 text-sm">
          Failed to load catalog: {error?.data?.message || 'Unable to reach product API.'}
        </div>
      )}

      {/* Product Grid / Skeleton Loader */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/60 border border-slate-800 rounded-2xl">
          <p className="text-lg font-medium text-slate-200">No matching products found</p>
          <p className="text-sm text-slate-400 mt-1">
            Try clearing your search term or widening the price range.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 text-sm font-semibold cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity duration-200 ${
            isFetching ? 'opacity-65' : 'opacity-100'
          }`}
        >
          {products.map((product) => (
            <ProductCard key={product.id || product._id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination Footer */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => updateFilterParam('page', currentPage - 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-200 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Prev
          </button>

          <span className="text-sm text-slate-400">
            Page <strong className="text-slate-100">{pagination.page}</strong> of{' '}
            <strong className="text-slate-100">{pagination.totalPages}</strong>
          </span>

          <button
            type="button"
            disabled={currentPage >= pagination.totalPages}
            onClick={() => updateFilterParam('page', currentPage + 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-200 disabled:opacity-40 cursor-pointer"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
}
