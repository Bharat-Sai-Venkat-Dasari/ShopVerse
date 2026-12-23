export function ShopVerseLogo({ variant = 'light', size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 40 : 34;
  const titleColor = variant === 'dark' ? '#0F172A' : '#FFFFFF';
  const subColor = variant === 'dark' ? '#64748B' : '#94A3B8';

  return (
    <span className="d-inline-flex align-items-center gap-2">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="14"
          fill={variant === 'dark' ? '#0F172A' : '#1E293B'}
          stroke="#2563EB"
          strokeWidth="2"
        />
        <path
          d="M14 19H20L25.2 41.2C25.5 42.6 26.7 43.5 28.1 43.5H46.5C47.9 43.5 49.1 42.6 49.4 41.3L53 25H23"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="28.5" cy="51" r="3.5" fill="#F59E0B" />
        <circle cx="45.5" cy="51" r="3.5" fill="#F59E0B" />
        <path
          d="M38 11L40.2 15.8L45 18L40.2 20.2L38 25L35.8 20.2L31 18L35.8 15.8L38 11Z"
          fill="#2563EB"
          stroke="#F59E0B"
          strokeWidth="1.5"
        />
      </svg>
      <span className="d-flex flex-column lh-1">
        <span
          style={{
            fontFamily: 'var(--nc-font-display)',
            fontWeight: 800,
            fontSize: size === 'sm' ? '1.05rem' : size === 'lg' ? '1.45rem' : '1.25rem',
            letterSpacing: '-0.025em',
            color: titleColor,
          }}
        >
          Shop<span style={{ color: '#F59E0B' }}>Verse</span>
        </span>
        {showTagline && (
          <span style={{ fontSize: '10px', color: subColor, marginTop: '2px', fontWeight: 500 }}>
            Everything You Need, All in One Place.
          </span>
        )}
      </span>
    </span>
  );
}

export const NovaCartLogo = ShopVerseLogo;
