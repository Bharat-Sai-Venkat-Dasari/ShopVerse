import { useMemo } from 'react';
import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BudgetAndBrandsSection } from '../../components/home/BudgetAndBrandsSection';
import { CategoryStrip } from '../../components/home/CategoryStrip';
import { CuratedGridRow } from '../../components/home/CuratedGridRow';
import { FlashSaleSection } from '../../components/home/FlashSaleSection';
import { HeroCarousel } from '../../components/home/HeroCarousel';
import { ProductShelfSection } from '../../components/home/ProductShelfSection';
import { ProductCard } from '../../components/products/ProductCard';
import {
  useCart,
  useCategories,
  useCoupons,
  useDocumentTitle,
  useProducts,
  useUI,
  useWishlist,
} from '../../hooks';
import { recommendationService } from '../../services/recommendationService';
import { calculateDiscountPercentage } from '../../utils/format';

export function HomePage() {
  useDocumentTitle(
    'NovaCart — Discover More. Shop Smarter.',
    'Indian online shopping marketplace for smartphones, laptops, electronics, fashion, appliances, furniture, and everyday groceries.',
  );

  const { activeCategories, brands } = useCategories();
  const { activeProducts, productsById } = useProducts();
  const { activeBanners, activeFlashSale, activeCampaigns } = useCoupons();
  const { items: cartItems } = useCart();
  const { wishlistEntries } = useWishlist();
  const { recentlyViewedIds, recentSearches, clearBrowsingHistory } = useUI();

  const buckets = useMemo(() => {
    const byCat = (catId) => activeProducts.filter((p) => p.categoryId === catId);
    const flashProducts = activeFlashSale
      ? (activeFlashSale.productIds || []).map((id) => productsById[id]).filter(Boolean)
      : [];

    const bestDeals = [...activeProducts]
      .sort(
        (a, b) =>
          calculateDiscountPercentage(b.mrp, b.price) - calculateDiscountPercentage(a.mrp, a.price),
      )
      .slice(0, 10);

    const bestSellers = activeProducts.filter((p) => p.isBestSeller).slice(0, 8);
    const trending = activeProducts.filter((p) => p.isTrending).slice(0, 10);
    const newArrivals = activeProducts.filter((p) => p.isNewArrival).slice(0, 10);
    const topRated = [...activeProducts]
      .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
      .slice(0, 10);
    const under499 = activeProducts.filter((p) => p.price <= 499).slice(0, 10);
    const under999 = activeProducts.filter((p) => p.price <= 999).slice(0, 10);

    const recommended = recommendationService.getPersonalizedRecommendations({
      products: activeProducts,
      recentlyViewedIds,
      wishlistIds: wishlistEntries.map((w) => w.productId),
      cartItems,
      recentSearches,
      limit: 10,
    });

    const recentlyViewed = recentlyViewedIds.map((id) => productsById[id]).filter(Boolean);

    return {
      flashProducts,
      bestDeals,
      bestSellers,
      smartphones: byCat('CAT001'),
      laptops: [...byCat('CAT002'), ...byCat('CAT003')],
      electronics: [...byCat('CAT004'), ...byCat('CAT005')],
      fashion: [...byCat('CAT007'), ...byCat('CAT008'), ...byCat('CAT009')],
      footwear: byCat('CAT010'),
      homeAndAppliances: [...byCat('CAT006'), ...byCat('CAT012'), ...byCat('CAT013')],
      beautyAndGrocery: [...byCat('CAT011'), ...byCat('CAT014')],
      trending,
      newArrivals,
      topRated,
      under499,
      under999,
      recommended,
      recentlyViewed,
    };
  }, [
    activeFlashSale,
    activeProducts,
    cartItems,
    productsById,
    recentSearches,
    recentlyViewedIds,
    wishlistEntries,
  ]);

  return (
    <div className="pb-4">
      <CategoryStrip categories={activeCategories} />

      <div className="nc-container mt-3">
        <HeroCarousel banners={activeBanners} />
        {activeCampaigns
          .filter((c) => c.id !== activeFlashSale?.id)
          .map((c) => (
            <ProductShelfSection
              key={c.id}
              title={c.title}
              products={c.productIds.map((id) => productsById[id]).filter((p) => p?.isActive)}
              viewAllTo={c.targetLink}
            />
          ))}

        <CuratedGridRow />

        <FlashSaleSection flashSale={activeFlashSale} products={buckets.flashProducts} />

        <ProductShelfSection
          title="Today's Best Deals"
          subtitle="Highest price drops across top Indian marketplace categories"
          products={buckets.bestDeals}
          viewAllTo="/deals"
          cardVariant="compact"
        />

        {/* Split Promotional Strip */}
        <div className="row g-3 my-3">
          <div className="col-md-6">
            <div
              className="rounded-3 p-4 text-white d-flex flex-column justify-content-between h-100"
              style={{
                background: 'linear-gradient(120deg, #0F172A 0%, #1E3A8A 100%)',
              }}
            >
              <div>
                <span className="nc-badge nc-badge-bestseller mb-2">ELECTRONICS SPECIAL</span>
                <h3 className="h4 text-white fw-bold">Flat 15% Off Tech Upgrades</h3>
                <p className="text-light opacity-75 small mb-3">
                  Save up to ₹3,000 on Smartphones, Laptops, Monitors & 4K TVs with code{' '}
                  <strong>ELECTRO15</strong>.
                </p>
              </div>
              <div>
                <Link to="/category/smartphones" className="nc-btn nc-btn-amber nc-btn-sm">
                  Shop Electronics →
                </Link>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div
              className="rounded-3 p-4 text-white d-flex flex-column justify-content-between h-100"
              style={{
                background: 'linear-gradient(120deg, #1E293B 0%, #7C2D12 100%)',
              }}
            >
              <div>
                <span className="nc-badge nc-badge-trending mb-2">FASHION FESTIVAL</span>
                <h3 className="h4 text-white fw-bold">Extra 25% Off Apparel & Footwear</h3>
                <p className="text-light opacity-75 small mb-3">
                  Refresh your wardrobe with curated denim, kurtas, dresses & sneakers using code{' '}
                  <strong>FASHION25</strong>.
                </p>
              </div>
              <div>
                <Link to="/category/mens-fashion" className="nc-btn nc-btn-amber nc-btn-sm">
                  Explore Fashion →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <ProductShelfSection
          title="Best Sellers on NovaCart"
          subtitle="Customer favorites with verified simulated ratings"
          products={buckets.bestSellers}
          viewAllTo="/best-sellers"
          layout="grid"
        />

        <ProductShelfSection
          title="Top Smartphone Offers"
          products={buckets.smartphones}
          viewAllTo="/category/smartphones"
        />

        <ProductShelfSection
          title="Laptop & Computer Deals"
          products={buckets.laptops}
          viewAllTo="/category/laptops"
        />

        <BudgetAndBrandsSection brands={brands} />

        <ProductShelfSection
          title="Men's, Women's & Kids' Fashion"
          products={buckets.fashion}
          viewAllTo="/category/womens-fashion"
        />

        <ProductShelfSection
          title="Footwear Collections"
          products={buckets.footwear}
          viewAllTo="/category/footwear"
          cardVariant="compact"
        />

        <ProductShelfSection
          title="Home, Kitchen, Appliances & Furniture"
          products={buckets.homeAndAppliances}
          viewAllTo="/category/home-kitchen"
        />

        <ProductShelfSection
          title="Beauty, Personal Care & Grocery Essentials"
          products={buckets.beautyAndGrocery}
          viewAllTo="/category/grocery"
          cardVariant="compact"
        />

        <ProductShelfSection
          title="Deals Under ₹499 & ₹999"
          subtitle="Budget-friendly daily essentials and accessories"
          products={buckets.under499.length >= 6 ? buckets.under499 : buckets.under999}
          viewAllTo="/products?maxPrice=999"
        />

        <ProductShelfSection
          title="Trending Now & New Arrivals"
          products={[...buckets.trending.slice(0, 5), ...buckets.newArrivals.slice(0, 5)]}
          viewAllTo="/new-arrivals"
        />

        <ProductShelfSection
          title="Top Rated Products"
          products={buckets.topRated}
          viewAllTo="/products?sort=rating_desc"
          cardVariant="compact"
        />

        <ProductShelfSection
          title="Recommended for You"
          subtitle="Personalized locally from your browsing, cart, and wishlist activity"
          products={buckets.recommended}
          viewAllTo="/products"
        />

        {buckets.recentlyViewed.length > 0 && (
          <section className="nc-card p-3 p-md-4 my-4">
            <div className="nc-section-header">
              <h2 className="nc-section-title">Recently Viewed Products</h2>
              <button
                type="button"
                onClick={clearBrowsingHistory}
                className="nc-btn nc-btn-ghost nc-btn-sm text-danger"
              >
                <Trash2 size={14} /> Clear History
              </button>
            </div>
            <div className="nc-shelf-track nc-scroll-x">
              {buckets.recentlyViewed.map((prod) => (
                <ProductCard key={prod.id} product={prod} variant="compact" />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
