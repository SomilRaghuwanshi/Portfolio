/**
 * Compact LeetCode contest tier badge (Knight / Guardian) derived from rating & percentile.
 */

export function getLeetCodeTier(rating = 0, topPercent = 100) {
  if (rating >= 2150 || (topPercent > 0 && topPercent <= 5)) {
    return 'Guardian';
  }
  if (rating >= 1800 || (topPercent > 0 && topPercent <= 25)) {
    return 'Knight';
  }
  return null;
}

function KnightEmblem({ className = 'w-3 h-3' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 2.5L4.5 5.8v5.7c0 4.8 3.2 9.1 7.5 10.5 4.3-1.4 7.5-5.7 7.5-10.5V5.8L12 2.5z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Minimal chess knight silhouette */}
      <path
        d="M9.2 16.5h5.8l-.6-2.2c.9-1.1 1.4-2.5 1.1-4.1-.2-1-.9-1.8-1.7-2.2l-.6-1.3-1.3.9c-.9.1-1.9.6-2.6 1.5l-1 1.5 1.3.9 1.3-.6c.3-.1.7.1.6.5-.2.9-1 1.7-1.9 2.4l-.4 2.7z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function LeetCodeTierBadge({ rating, topPercent, size = 'sm', className = '' }) {
  const tier = getLeetCodeTier(rating, topPercent);
  if (!tier) return null;

  const isGuardian = tier === 'Guardian';
  const colorClasses = isGuardian
    ? 'border-sky-400/35 bg-sky-400/10 text-sky-300'
    : 'border-[#FFA116]/35 bg-[#FFA116]/10 text-[#FFB84D]';

  const sizeClasses =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[9px] gap-1'
      : 'px-2 py-0.5 text-[10px] gap-1';

  return (
    <span
      title={`LeetCode ${tier} Badge`}
      className={`inline-flex items-center rounded-full border font-ui font-semibold uppercase tracking-[0.06em] tabular-nums leading-none align-middle select-none ${colorClasses} ${sizeClasses} ${className}`}
    >
      <KnightEmblem className={size === 'xs' ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
      <span>{tier}</span>
    </span>
  );
}
