import { useMemo, useState } from 'react';
import { Filter, LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { EmptyState } from '../../components/common/EmptyState';
import { Pagination } from '../../components/common/Pagination';
import { ProductCard } from '../../components/products/ProductCard';
import { useCategories, useCoupons, useDocumentTitle, useProducts } from '../../hooks';
import { productService } from '../../services/productService';
import { searchService } from '../../services/searchService';
import { calculateDiscountPercentage, formatINR } from '../../utils/format';

const PAGE_SIZE = 16;

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'popularity', label: 'Popularity' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating_desc', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'discount_desc', label: 'Biggest Discount' },
];

export function ProductListingPage({ mode = 'all' }) {
  const { slug, subcategory: subSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeProducts, productsById } = useProducts();
  const {
    activeCategories,
    subcategories,
    brands,
    sellers,
    categoriesById,
    subcategoriesById,
    brandsById,
  } = useCategories();
  const { activeFlashSale } = useCoupons();

  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const matchedCategory =
    mode === 'category' ? activeCategories.find((c) => c.slug === slug) : null;
  const matchedSubcategory =
    mode === 'category' && subSlug
      ? subcategories.find((s) => s.slug === subSlug && s.categoryId === matchedCategory?.id)
      : null;
  const matchedBrand = mode === 'brand' ? brands.find((b) => b.slug === slug) : null;

  const queryParam = searchParams.get('q') || '';
  const sortParam = searchParams.get('sort') || (mode === 'deals' ? 'discount_desc' : 'relevance');
  const pageParam = Math.max(1, Number(searchParams.get('page') || 1));

  const selectedCatParam = searchParams.get('category') || '';
  const selectedBrands = useMemo(
    () => (searchParams.get('brands') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const selectedSellers = useMemo(
    () => (searchParams.get('sellers') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const selectedColors = useMemo(
    () => (searchParams.get('colors') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const selectedSizes = useMemo(
    () => (searchParams.get('sizes') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const selectedRams = useMemo(
    () => (searchParams.get('rams') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const selectedStorages = useMemo(
    () => (searchParams.get('storages') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const minDiscount = searchParams.get('minDiscount') || '';
  const inStockOnly = searchParams.get('inStock') === 'true';

  const pageTitle = useMemo(() => {
    if (mode === 'search') return queryParam ? `Search results for "${queryParam}"` : 'Search Marketplace';
    if (mode === 'category' && matchedSubcategory) return matchedSubcategory.name;
    if (mode === 'category' && matchedCategory) return matchedCategory.name;
    if (mode === 'brand' && matchedBrand) return `${matchedBrand.name} Store`;
    if (mode === 'deals') return "Today's Best Deals";
    if (mode === 'flash-sale') return 'Flash Sale — Limited Time Offers';
    if (mode === 'new-arrivals') return 'New Arrivals';
    if (mode === 'best-sellers') return 'Best Sellers';
    return 'All Marketplace Products';
  }, [matchedBrand, matchedCategory, matchedSubcategory, mode, queryParam]);

  useDocumentTitle(pageTitle);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
      next.delete(key);
    } else if (Array.isArray(value)) {
      next.set(key, value.join(','));
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const toggleMultiParam = (key, currentList, itemValue) => {
    const exists = currentList.includes(itemValue);
    const nextList = exists
      ? currentList.filter((x) => x !== itemValue)
      : [...currentList, itemValue];
    updateParam(key, nextList);
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams();
    if (queryParam) next.set('q', queryParam);
    setSearchParams(next);
  };

  // Base pool by route mode
  const basePool = useMemo(() => {
    let pool = activeProducts;
    if (mode === 'search' && queryParam) {
      pool = searchService.searchProducts(activeProducts, queryParam, {
        brandsById,
        categoriesById,
        subcategoriesById,
        categoryFilter: selectedCatParam || 'all',
      });
    } else if (mode === 'flash-sale' && activeFlashSale) {
      pool = (activeFlashSale.productIds || []).map((id) => productsById[id]).filter(Boolean);
    } else if (mode === 'deals') {
      pool = activeProducts.filter((p) => calculateDiscountPercentage(p.mrp, p.price) >= 20);
    } else if (mode === 'new-arrivals') {
      pool = activeProducts.filter((p) => p.isNewArrival);
    } else if (mode === 'best-sellers') {
      pool = activeProducts.filter((p) => p.isBestSeller);
    }

    if (matchedCategory) {
      pool = pool.filter((p) => p.categoryId === matchedCategory.id);
    }
    if (matchedSubcategory) {
      pool = pool.filter((p) => p.subcategoryId === matchedSubcategory.id);
    }
    if (matchedBrand) {
      pool = pool.filter((p) => p.brandId === matchedBrand.id);
    }
    return pool;
  }, [
    activeFlashSale,
    activeProducts,
    brandsById,
    categoriesById,
    matchedBrand,
    matchedCategory,
    matchedSubcategory,
    mode,
    productsById,
    queryParam,
    selectedCatParam,
    subcategoriesById,
  ]);

  const facets = useMemo(() => productService.extractFilterFacets(basePool), [basePool]);

  const filteredAndSorted = useMemo(() => {
    const filtered = productService.filterProducts(basePool, {
      categoryId: mode !== 'category' && selectedCatParam && selectedCatParam !== 'all' ? selectedCatParam : null,
      brandIds: selectedBrands,
      sellerIds: selectedSellers,
      minPrice,
      maxPrice,
      minRating,
      minDiscount,
      inStockOnly,
      colors: selectedColors,
      sizes: selectedSizes,
      rams: selectedRams,
      storages: selectedStorages,
    });
    return productService.sortProducts(filtered, sortParam);
  }, [
    basePool,
    inStockOnly,
    maxPrice,
    minDiscount,
    minPrice,
    minRating,
    mode,
    selectedBrands,
    selectedCatParam,
    selectedColors,
    selectedRams,
    selectedSellers,
    selectedSizes,
    selectedStorages,
    sortParam,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(pageParam, totalPages);
  const paginatedProducts = filteredAndSorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const activeChips = [];
  if (selectedCatParam && selectedCatParam !== 'all') {
    activeChips.push({
      label: `Category: ${categoriesById[selectedCatParam]?.name || selectedCatParam}`,
      onRemove: () => updateParam('category', ''),
    });
  }
  selectedBrands.forEach((id) =>
    activeChips.push({
      label: `Brand: ${brandsById[id]?.name || id}`,
      onRemove: () => toggleMultiParam('brands', selectedBrands, id),
    })
  );
  if (minPrice || maxPrice) {
    activeChips.push({
      label: `Price: ${minPrice ? formatINR(minPrice) : '₹0'} – ${maxPrice ? formatINR(maxPrice) : 'Any'}`,
      onRemove: () => {
        const next = new URLSearchParams(searchParams);
        next.delete('minPrice');
        next.delete('maxPrice');
        next.delete('page');
        setSearchParams(next);
      },
    });
  }
  if (minRating) {
    activeChips.push({
      label: `${minRating}★ & above`,
      onRemove: () => updateParam('minRating', ''),
    });
  }
  if (minDiscount) {
    activeChips.push({
      label: `${minDiscount}%+ Off`,
      onRemove: () => updateParam('minDiscount', ''),
    });
  }
  if (inStockOnly) {
    activeChips.push({
      label: 'In Stock Only',
      onRemove: () => updateParam('inStock', ''),
    });
  }
  selectedColors.forEach((c) =>
    activeChips.push({ label: `Color: ${c}`, onRemove: () => toggleMultiParam('colors', selectedColors, c) })
  );
  selectedSizes.forEach((s) =>
    activeChips.push({ label: `Size: ${s}`, onRemove: () => toggleMultiParam('sizes', selectedSizes, s) })
  );
  selectedRams.forEach((r) =>
    activeChips.push({ label: `RAM: ${r}`, onRemove: () => toggleMultiParam('rams', selectedRams, r) })
  );
  selectedStorages.forEach((st) =>
    activeChips.push({ label: `Storage: ${st}`, onRemove: () => toggleMultiParam('storages', selectedStorages, st) })
  );

  const breadcrumbs = [];
  if (matchedCategory) {
    breadcrumbs.push({ label: matchedCategory.name, to: `/category/${matchedCategory.slug}` });
    if (matchedSubcategory) breadcrumbs.push({ label: matchedSubcategory.name });
  } else if (matchedBrand) {
    breadcrumbs.push({ label: 'Brands', to: '/brands' });
    breadcrumbs.push({ label: matchedBrand.name });
  } else {
    breadcrumbs.push({ label: pageTitle });
  }

  const filterSidebarContent = (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex align-items-center justify-content-between border-bottom pb-2">
        <span className="fw-bold d-flex align-items-center gap-2">
          <Filter size={16} /> Filters
        </span>
        {activeChips.length > 0 && (
          <button
            type="button"
            className="btn btn-link btn-sm p-0 text-danger text-decoration-none fw-semibold"
            onClick={clearAllFilters}
          >
            Clear All
          </button>
        )}
      </div>

      {/* Subcategories or Categories */}
      {matchedCategory ? (
        <div>
          <div className="fw-bold small mb-2">Subcategories</div>
          <div className="d-flex flex-column gap-1">
            <Link
              to={`/category/${matchedCategory.slug}`}
              className={`small text-decoration-none py-1 ${!matchedSubcategory ? 'fw-bold text-primary' : 'text-secondary'}`}
            >
              All {matchedCategory.name}
            </Link>
            {subcategories
              .filter((s) => s.categoryId === matchedCategory.id && s.isActive !== false)
              .map((sub) => (
                <Link
                  key={sub.id}
                  to={`/category/${matchedCategory.slug}/${sub.slug}`}
                  className={`small text-decoration-none py-1 ${
                    matchedSubcategory?.id === sub.id ? 'fw-bold text-primary' : 'text-secondary'
                  }`}
                >
                  {sub.name}
                </Link>
              ))}
          </div>
        </div>
      ) : (
        <div>
          <label className="fw-bold small mb-2 d-block">Category</label>
          <select
            className="nc-select form-select-sm"
            value={selectedCatParam || 'all'}
            onChange={(e) => updateParam('category', e.target.value === 'all' ? '' : e.target.value)}
          >
            <option value="all">All Categories</option>
            {activeCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Price Range */}
      <div>
        <div className="fw-bold small mb-2">Price Range (₹)</div>
        <div className="d-flex gap-2 mb-2">
          <input
            type="number"
            className="nc-input py-1 px-2 small"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            aria-label="Minimum price"
          />
          <input
            type="number"
            className="nc-input py-1 px-2 small"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            aria-label="Maximum price"
          />
        </div>
        <div className="d-flex flex-wrap gap-1">
          {[
            { label: 'Under ₹499', min: '', max: '499' },
            { label: 'Under ₹999', min: '', max: '999' },
            { label: '₹1K–₹10K', min: '1000', max: '10000' },
            { label: '₹25K+', min: '25000', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="nc-btn nc-btn-outline nc-btn-sm"
              style={{ fontSize: '11px', padding: '3px 8px' }}
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                if (preset.min) next.set('minPrice', preset.min);
                else next.delete('minPrice');
                if (preset.max) next.set('maxPrice', preset.max);
                else next.delete('maxPrice');
                next.delete('page');
                setSearchParams(next);
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      {facets.brandCounts.size > 0 && mode !== 'brand' && (
        <div>
          <div className="fw-bold small mb-2">Brand</div>
          <div className="d-flex flex-column gap-1" style={{ maxHeight: 190, overflowY: 'auto' }}>
            {Array.from(facets.brandCounts.entries()).map(([bId, count]) => {
              const brand = brandsById[bId];
              if (!brand) return null;
              return (
                <label key={bId} className="d-flex align-items-center justify-content-between small cursor-pointer">
                  <span className="d-flex align-items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(bId)}
                      onChange={() => toggleMultiParam('brands', selectedBrands, bId)}
                    />
                    <span>{brand.name}</span>
                  </span>
                  <span className="text-secondary">({count})</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Rating & Discount */}
      <div>
        <div className="fw-bold small mb-2">Customer Rating</div>
        <div className="d-flex flex-column gap-1">
          {['4.5', '4', '3.5'].map((r) => (
            <label key={r} className="d-flex align-items-center gap-2 small">
              <input
                type="radio"
                name="minRating"
                checked={minRating === r}
                onChange={() => updateParam('minRating', r)}
              />
              <span>{r}★ & above</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="fw-bold small mb-2">Discount</div>
        <div className="d-flex flex-column gap-1">
          {['10', '20', '30', '40'].map((d) => (
            <label key={d} className="d-flex align-items-center gap-2 small">
              <input
                type="radio"
                name="minDiscount"
                checked={minDiscount === d}
                onChange={() => updateParam('minDiscount', d)}
              />
              <span>{d}% Off or more</span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="d-flex align-items-center gap-2 small fw-semibold">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
          />
          <span>Exclude Out of Stock</span>
        </label>
      </div>

      {/* Attribute Facets (Color / Size / RAM / Storage) */}
      {facets.colors.length > 0 && (
        <div>
          <div className="fw-bold small mb-2">Color</div>
          <div className="d-flex flex-wrap gap-1">
            {facets.colors.slice(0, 10).map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => toggleMultiParam('colors', selectedColors, color)}
                className={`nc-btn nc-btn-sm ${
                  selectedColors.includes(color) ? 'nc-btn-navy' : 'nc-btn-outline'
                }`}
                style={{ fontSize: '11px', padding: '4px 8px' }}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {facets.sizes.length > 0 && (
        <div>
          <div className="fw-bold small mb-2">Size</div>
          <div className="d-flex flex-wrap gap-1">
            {facets.sizes.slice(0, 10).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => toggleMultiParam('sizes', selectedSizes, sz)}
                className={`nc-btn nc-btn-sm ${
                  selectedSizes.includes(sz) ? 'nc-btn-navy' : 'nc-btn-outline'
                }`}
                style={{ fontSize: '11px', padding: '4px 8px' }}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      )}

      {facets.rams.length > 0 && (
        <div>
          <div className="fw-bold small mb-2">RAM</div>
          <div className="d-flex flex-wrap gap-1">
            {facets.rams.map((ram) => (
              <button
                key={ram}
                type="button"
                onClick={() => toggleMultiParam('rams', selectedRams, ram)}
                className={`nc-btn nc-btn-sm ${
                  selectedRams.includes(ram) ? 'nc-btn-navy' : 'nc-btn-outline'
                }`}
                style={{ fontSize: '11px', padding: '4px 8px' }}
              >
                {ram}
              </button>
            ))}
          </div>
        </div>
      )}

      {facets.storages.length > 0 && (
        <div>
          <div className="fw-bold small mb-2">Storage</div>
          <div className="d-flex flex-wrap gap-1">
            {facets.storages.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => toggleMultiParam('storages', selectedStorages, st)}
                className={`nc-btn nc-btn-sm ${
                  selectedStorages.includes(st) ? 'nc-btn-navy' : 'nc-btn-outline'
                }`}
                style={{ fontSize: '11px', padding: '4px 8px' }}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Seller Filter */}
      <div>
        <div className="fw-bold small mb-2">Seller</div>
        <div className="d-flex flex-column gap-1">
          {sellers.slice(0, 6).map((sel) => (
            <label key={sel.id} className="d-flex align-items-center gap-2 small">
              <input
                type="checkbox"
                checked={selectedSellers.includes(sel.id)}
                onChange={() => toggleMultiParam('sellers', selectedSellers, sel.id)}
              />
              <span>{sel.name}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="nc-container py-4">
      <Breadcrumbs items={breadcrumbs} />

      {/* Header Banner */}
      <div className="nc-card p-3 p-md-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2">
          <div>
            <h1 className="h3 fw-bold mb-1">{pageTitle}</h1>
            <p className="text-secondary small mb-0">
              {matchedCategory?.description ||
                matchedBrand?.description ||
                `Showing ${filteredAndSorted.length} product(s) in our demonstration marketplace catalog.`}
            </p>
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <button
              type="button"
              className="nc-btn nc-btn-outline nc-btn-sm d-lg-none"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal size={15} /> Filters ({activeChips.length})
            </button>

            <select
              className="nc-select form-select-sm"
              style={{ width: 'auto' }}
              value={sortParam}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>

            <div className="btn-group d-none d-sm-inline-flex" role="group" aria-label="View toggle">
              <button
                type="button"
                className={`nc-btn nc-btn-sm ${viewMode === 'grid' ? 'nc-btn-navy' : 'nc-btn-outline'}`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                className={`nc-btn nc-btn-sm ${viewMode === 'list' ? 'nc-btn-navy' : 'nc-btn-outline'}`}
                onClick={() => setViewMode('list')}
                aria-label="List view"
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-3 border-top">
            <span className="small text-secondary fw-semibold">Active:</span>
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.onRemove}
                className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 d-inline-flex align-items-center gap-1 py-2 px-2"
                style={{ cursor: 'pointer' }}
              >
                <span>{chip.label}</span>
                <X size={12} />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="btn btn-link btn-sm text-danger text-decoration-none p-0 ms-1"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      <div className="row g-4">
        {/* Desktop Sidebar */}
        <aside className="col-lg-3 d-none d-lg-block">
          <div className="nc-card p-3">{filterSidebarContent}</div>
        </aside>

        {/* Product Results */}
        <div className="col-lg-9">
          {paginatedProducts.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description={
                mode === 'search'
                  ? `We could not find items matching "${queryParam}". Try searching "Smartphone", "Headphones", "Shoes", or clear active filters.`
                  : 'Try broadening your price range or clearing a few selected filters.'
              }
              actionLabel="Reset Filters & Browse All"
              onAction={clearAllFilters}
            />
          ) : viewMode === 'list' ? (
            <div className="d-flex flex-column gap-3">
              {paginatedProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} variant="list" />
              ))}
            </div>
          ) : (
            <div className="row g-3">
              {paginatedProducts.map((prod) => (
                <div key={prod.id} className="col-6 col-md-4 col-xl-3">
                  <ProductCard product={prod} variant="grid" />
                </div>
              ))}
            </div>
          )}

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={(p) => updateParam('page', p)}
          />
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="nc-modal-backdrop d-lg-none justify-content-start p-0"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFiltersOpen(false);
          }}
        >
          <div
            className="bg-white h-100 p-3 overflow-y-auto"
            style={{ width: 'min(340px, 90vw)' }}
          >
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="mb-0 fw-bold">Filters</h5>
              <button
                type="button"
                className="nc-btn nc-btn-ghost p-1"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>
            {filterSidebarContent}
            <button
              type="button"
              className="nc-btn nc-btn-primary w-100 mt-4"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {filteredAndSorted.length} Products
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
