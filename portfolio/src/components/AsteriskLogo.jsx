export default function AsteriskLogo({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <g stroke="#E8423F" strokeWidth="7" strokeLinecap="round">
        <line x1="32" y1="10" x2="32" y2="54" />
        <line x1="13" y1="21" x2="51" y2="43" />
        <line x1="51" y1="21" x2="13" y2="43" />
      </g>
    </svg>
  );
}
