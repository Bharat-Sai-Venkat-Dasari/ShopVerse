import { useEffect, useState } from 'react';
import { Flame, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../products/ProductCard';

function getRemaining(endIso) {
  const diff = Math.max(0, new Date(endIso).getTime() - Date.now());
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return {
    expired: diff <= 0,
    hrs: String(hrs).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0'),
  };
}

export function FlashSaleSection({ flashSale, products = [] }) {
  const [timeLeft, setTimeLeft] = useState(() =>
    flashSale ? getRemaining(flashSale.endDate) : { expired: true }
  );

  useEffect(() => {
    if (!flashSale) return undefined;
    setTimeLeft(getRemaining(flashSale.endDate));
    const timer = setInterval(() => {
      setTimeLeft(getRemaining(flashSale.endDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [flashSale]);

  if (!flashSale || timeLeft.expired || products.length === 0) return null;

  return (
    <section className="nc-card p-3 p-md-4 my-4 border-warning border-opacity-50">
      <div className="nc-section-header flex-wrap">
        <div className="d-flex align-items-center flex-wrap gap-3">
          <div className="d-flex align-items-center gap-2">
            <span
              className="rounded-circle bg-warning text-dark d-inline-flex align-items-center justify-content-center"
              style={{ width: 32, height: 32 }}
            >
              <Zap size={18} fill="currentColor" />
            </span>
            <div>
              <h2 className="nc-section-title d-flex align-items-center gap-2">
                {flashSale.title}
                <span className="nc-badge nc-badge-trending">
                  <Flame size={11} /> {flashSale.discountBadge}
                </span>
              </h2>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="small text-secondary fw-semibold">Ends in:</span>
            <div className="nc-countdown-group" aria-label="Flash sale countdown">
              <span className="nc-countdown-box">{timeLeft.hrs}h</span>
              <span>:</span>
              <span className="nc-countdown-box">{timeLeft.mins}m</span>
              <span>:</span>
              <span className="nc-countdown-box">{timeLeft.secs}s</span>
            </div>
          </div>
        </div>

        <Link to="/flash-sale" className="nc-btn nc-btn-navy nc-btn-sm">
          View All Flash Deals →
        </Link>
      </div>

      <div className="nc-shelf-track nc-scroll-x">
        {products.slice(0, 10).map((prod) => (
          <ProductCard key={prod.id} product={prod} variant="compact" />
        ))}
      </div>
    </section>
  );
}
