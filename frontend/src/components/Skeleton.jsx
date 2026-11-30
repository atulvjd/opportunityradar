/** Placeholder shell shown while the session and first snapshot load. */
export function AppSkeleton({ label }) {
  return (
    <div className="app-skeleton" role="status" aria-live="polite">
      <span className="visually-hidden">{label}</span>
      <aside className="skeleton-sidebar" aria-hidden="true">
        <span className="skeleton" style={{ width: 150, height: 26 }} />
        <span className="skeleton" style={{ height: 58, marginTop: 14 }} />
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className="skeleton" style={{ height: 18, width: `${62 + ((i * 17) % 30)}%` }} />
        ))}
      </aside>
      <div className="skeleton-main" aria-hidden="true">
        <span className="skeleton" style={{ height: 14, width: 180 }} />
        <span className="skeleton" style={{ height: 34, width: "46%", marginTop: 4 }} />
        <span className="skeleton" style={{ height: 15, width: "34%" }} />
        <span className="skeleton skeleton-hero" />
        <div className="skeleton-grid">
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i} className="skeleton" style={{ height: 124 }} />
          ))}
        </div>
      </div>
      <p className="skeleton-caption" aria-hidden="true">
        {label}
      </p>
    </div>
  );
}
