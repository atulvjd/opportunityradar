import { useRef } from "react";
import { Check, Compass, LoaderCircle } from "lucide-react";
import { pretty } from "../lib/format";

export function Badge({ children, tone = "neutral", className = "" }) {
  return <span className={"badge " + tone + (className ? " " + className : "")}>{children}</span>;
}
export function Status({ value }) {
  // Pop only once the value has actually changed (e.g. after a confirmed decision); the key
  // remounts the badge on each change, so the animation plays once per change, never on re-renders.
  const first = useRef(value),
    changed = useRef(false);
  if (value !== first.current) changed.current = true;
  const tone = [
    "eligible",
    "approved",
    "submitted",
    "delivered",
    "ready_for_manual_submission",
    "completed",
  ].includes(value)
    ? "green"
    : ["pending", "awaiting_approval", "needs_information", "needs_review", "started"].includes(value)
      ? "amber"
      : ["ineligible", "rejected", "source_failed", "invalidated", "expired"].includes(value)
        ? "red"
        : "neutral";
  return (
    <Badge key={value} tone={tone} className={changed.current ? "badge-pop" : ""}>
      {pretty(value)}
    </Badge>
  );
}
export function Empty({ icon: Icon = Compass, title, text, children }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon size={26} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
    </div>
  );
}
export function Spinner() {
  return <LoaderCircle size={17} className="spin" />;
}
/**
 * busy: shows a spinner and always disables the button (even if `disabled={false}` is passed).
 * done: briefly swaps the icon for a check; only set after the server has confirmed the action.
 */
export function Button({ children, icon: Icon, className = "", busy, done, ...props }) {
  return (
    <button
      className={"button " + className}
      {...props}
      disabled={busy || props.disabled}
      aria-busy={busy || undefined}
    >
      {busy ? (
        <Spinner />
      ) : done ? (
        <Check size={16} className="button-check" />
      ) : Icon ? (
        <Icon size={16} />
      ) : null}
      {children}
    </button>
  );
}
export function Heading({ eyebrow, title, text, children }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      <div className="heading-actions">{children}</div>
    </div>
  );
}
