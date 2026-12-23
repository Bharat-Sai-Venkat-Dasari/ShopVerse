import { Link } from 'react-router-dom';
import { SafeImage } from '../common/SafeImage';

const CURATED_CARDS = [
  {
    title: 'Top Picks in Electronics',
    footerLabel: 'See all electronics',
    footerTo: '/category/electronics',
    tiles: [
      { label: '5G Smartphones', img: '/images/categories/cat-01.webp', to: '/category/smartphones' },
      { label: 'Ultrabooks & Laptops', img: '/images/categories/cat-02.webp', to: '/category/laptops' },
      { label: 'Audio & Wearables', img: '/images/categories/cat-04.webp', to: '/category/electronics' },
      { label: 'Monitors & Keyboards', img: '/images/categories/cat-03.webp', to: '/category/computers-accessories' },
    ],
  },
  {
    title: 'Upgrade Your Home',
    footerLabel: 'Shop home & appliances',
    footerTo: '/category/home-appliances',
    tiles: [
      { label: '4K Smart TVs', img: '/images/categories/cat-05.webp', to: '/category/televisions' },
      { label: 'Washers & Fridges', img: '/images/categories/cat-06.webp', to: '/category/home-appliances' },
      { label: 'Cookware & Blenders', img: '/images/categories/cat-12.webp', to: '/category/home-kitchen' },
      { label: 'Living Room Sofas', img: '/images/categories/cat-13.webp', to: '/category/furniture' },
    ],
  },
  {
    title: 'Fashion & Style Essentials',
    footerLabel: 'Explore fashion store',
    footerTo: '/category/mens-fashion',
    tiles: [
      { label: "Men's Apparel", img: '/images/categories/cat-07.webp', to: '/category/mens-fashion' },
      { label: "Women's Styles", img: '/images/categories/cat-08.webp', to: '/category/womens-fashion' },
      { label: 'Sneakers & Footwear', img: '/images/categories/cat-10.webp', to: '/category/footwear' },
      { label: 'Watches & Eyewear', img: '/images/categories/cat-19.webp', to: '/category/watches-accessories' },
    ],
  },
  {
    title: 'Everyday Must-Haves',
    footerLabel: 'Shop daily essentials',
    footerTo: '/category/grocery',
    tiles: [
      { label: 'Pantry & Grocery', img: '/images/categories/cat-14.webp', to: '/category/grocery' },
      { label: 'Beauty & Skincare', img: '/images/categories/cat-11.webp', to: '/category/beauty-personal-care' },
      { label: 'Sports & Cricket', img: '/images/categories/cat-15.webp', to: '/category/sports-fitness' },
      { label: 'Travel & Backpacks', img: '/images/categories/cat-20.webp', to: '/category/travel-luggage' },
    ],
  },
];

export function CuratedGridRow() {
  return (
    <section className="my-4" aria-label="Curated shopping collections">
      <div className="row g-3">
        {CURATED_CARDS.map((card) => (
          <div key={card.title} className="col-sm-6 col-xl-3">
            <div className="nc-curated-card">
              <h2 className="h6 fw-bold mb-1">{card.title}</h2>
              <div className="nc-curated-grid">
                {card.tiles.map((tile) => (
                  <Link key={tile.label} to={tile.to} className="nc-curated-tile">
                    <div className="nc-curated-tile-img">
                      <SafeImage src={tile.img} alt={tile.label} />
                    </div>
                    <span>{tile.label}</span>
                  </Link>
                ))}
              </div>
              <Link to={card.footerTo} className="small fw-semibold">
                {card.footerLabel} →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
