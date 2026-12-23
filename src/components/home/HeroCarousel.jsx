import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../common/SafeImage';

export function HeroCarousel({ banners = [] }) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const touchStartX = useRef(null);

  const count = banners.length;
  const safeIdx = count > 0 ? index % count : 0;

  const goNext = useCallback(() => {
    if (count > 1) setIndex((i) => (i + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count > 1) setIndex((i) => (i - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || isPaused || hovered) return undefined;
    const timer = setInterval(goNext, 5200);
    return () => clearInterval(timer);
  }, [count, goNext, hovered, isPaused]);

  if (count === 0) return null;

  const current = banners[safeIdx];

  return (
    <section
      className="nc-hero-carousel"
      aria-roledescription="carousel"
      aria-label="Featured marketplace promotions"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const diff = touchStartX.current - (e.changedTouches[0]?.clientX ?? 0);
        if (Math.abs(diff) > 45) {
          if (diff > 0) goNext();
          else goPrev();
        }
        touchStartX.current = null;
      }}
    >
      <div className="nc-hero-slide">
        <SafeImage
          src={current.image}
          alt={current.title}
          className="nc-hero-bg-img"
          loading="eager"
        />
        <div className="nc-hero-scrim" />

        <div className="nc-hero-content">
          {current.kicker && <div className="nc-hero-kicker">{current.kicker}</div>}
          <h1 className="nc-hero-title">{current.title}</h1>
          <p className="nc-hero-subtitle">{current.subtitle}</p>
          <div className="d-flex flex-wrap align-items-center gap-3">
            <Link to={current.targetLink || '/deals'} className="nc-btn nc-btn-amber nc-btn-lg">
              {current.ctaText || 'Shop Now'}
            </Link>
            {current.badgeText && (
              <span className="badge bg-white bg-opacity-10 border border-light border-opacity-25 text-light px-3 py-2">
                {current.badgeText}
              </span>
            )}
          </div>
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              className="nc-hero-arrow start-0 ms-2 ms-md-3"
              onClick={goPrev}
              aria-label="Previous slide"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="nc-hero-arrow end-0 me-2 me-md-3"
              onClick={goNext}
              aria-label="Next slide"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Indicators & Pause/Play control */}
        {count > 1 && (
          <div
            className="position-absolute bottom-0 start-0 end-0 d-flex align-items-center justify-content-center gap-2 pb-3"
            style={{ zIndex: 3 }}
          >
            <button
              type="button"
              className="btn btn-sm btn-dark bg-opacity-75 border-secondary text-white rounded-circle p-1 me-1"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Play banner slideshow' : 'Pause banner slideshow'}
              title={isPaused ? 'Play' : 'Pause'}
            >
              {isPaused ? <Play size={12} /> : <Pause size={12} />}
            </button>
            {banners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Go to slide ${idx + 1}: ${b.title}`}
                aria-current={idx === safeIdx ? 'true' : undefined}
                style={{
                  width: idx === safeIdx ? 24 : 8,
                  height: 8,
                  borderRadius: 99,
                  border: 'none',
                  background: idx === safeIdx ? '#F59E0B' : 'rgba(255,255,255,0.45)',
                  transition: 'width 200ms ease',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
