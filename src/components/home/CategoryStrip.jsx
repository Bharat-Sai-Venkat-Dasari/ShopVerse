import { Link } from 'react-router-dom';
import { SafeImage } from '../common/SafeImage';

export function CategoryStrip({ categories = [] }) {
  const featured = categories.filter((c) => c.isFeatured).slice(0, 12);
  const list = featured.length >= 10 ? featured : categories.slice(0, 12);

  return (
    <section className="nc-cat-strip" aria-label="Shop by category">
      <div className="nc-container">
        <div className="nc-cat-strip-grid">
          {list.map((cat) => (
            <Link key={cat.id} to={`/category/${cat.slug}`} className="nc-cat-tile">
              <div className="nc-cat-thumb">
                <SafeImage src={cat.image} alt={cat.name} loading="eager" />
              </div>
              <span className="nc-cat-name">{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
