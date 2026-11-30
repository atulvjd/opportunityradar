/** Small circular meter for a 0-100 score. Decorative: the number is always shown as text nearby. */
export function ScoreRing({ value, size = 16, stroke = 2.5, className = "" }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value || 0));
  return (
    <svg
      className={"score-ring " + className}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
    >
      <circle className="score-ring-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
      <circle
        className="score-ring-arc"
        cx={size / 2}
        cy={size / 2}
        r={r}
        strokeWidth={stroke}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - v / 100)}
        style={{ "--ring-c": c }}
      />
    </svg>
  );
}
