/**
 * Safe Display typography wrapper for Cravelo DEMO.
 * Uses var(--font-display) ONLY for A-Z, a-z, and space characters.
 * Any digit, punctuation, symbol, or accented character automatically falls back
 * to var(--font-serif-fallback) so there are zero missing-glyph boxes.
 */
export default function Display({ children, as: Tag = 'span', className = '' }) {
  const text = typeof children === 'string' ? children : String(children ?? '');
  const parts = text.split(/([^A-Za-z ]+)/g).filter(Boolean);

  return (
    <Tag
      className={`font-normal tracking-[0.005em] leading-[1.02] px-[0.04em] ${className}`}
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 400,
        fontStyle: 'normal',
        fontSynthesis: 'none',
      }}
    >
      {parts.map((part, idx) =>
        /^[A-Za-z ]+$/.test(part) ? (
          <span key={idx}>{part}</span>
        ) : (
          <span
            key={idx}
            style={{
              fontFamily: 'var(--font-serif-fallback)',
              fontWeight: 400,
            }}
          >
            {part}
          </span>
        )
      )}
    </Tag>
  );
}
