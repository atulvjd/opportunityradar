import { Compass, LoaderCircle } from "lucide-react";
import { pretty } from "../lib/format";

export function Badge({ children, tone = "neutral" }) {
  return <span className={"badge " + tone}>{children}</span>;
}
export function Status({ value }) {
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
  return <Badge tone={tone}>{pretty(value)}</Badge>;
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
export function Button({ children, icon: Icon, className = "", busy, ...props }) {
  return (
    <button className={"button " + className} disabled={busy || props.disabled} {...props}>
      {busy ? <Spinner /> : Icon ? <Icon size={16} /> : null}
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
