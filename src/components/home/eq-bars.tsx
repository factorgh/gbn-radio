export function EqBars({ className = "" }: { className?: string }) {
  return (
    <div className={`eq-bars ${className}`} aria-hidden>
      {Array.from({ length: 12 }).map((_, i) => (
        <span key={i} style={{ animationDelay: `${i * 0.08}s` }} />
      ))}
    </div>
  );
}
