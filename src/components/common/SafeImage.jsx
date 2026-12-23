import { useEffect, useState } from 'react';

const FALLBACK_URL = '/images/fallback-product.svg';

export function SafeImage({
  src,
  alt = '',
  className = '',
  style = undefined,
  loading = 'lazy',
  ...rest
}) {
  const [currentSrc, setCurrentSrc] = useState(src || FALLBACK_URL);

  useEffect(() => {
    setCurrentSrc(src || FALLBACK_URL);
  }, [src]);

  return (
    <img
      src={currentSrc || FALLBACK_URL}
      alt={alt}
      className={className}
      style={style}
      loading={loading}
      decoding="async"
      onError={() => {
        if (currentSrc !== FALLBACK_URL) {
          setCurrentSrc(FALLBACK_URL);
        }
      }}
      {...rest}
    />
  );
}
