import { useState } from "react";
import { Compass, ArrowUpRight, Clock3 } from "lucide-react";
import { icons } from "../lib/constants";
import { formatDate, daysLeft } from "../lib/format";
import { Status } from "./ui";
import { ScoreRing } from "./ScoreRing";

export function OpportunityCard({ opportunity: o, setSelected, compact = false, motion: given }) {
  // Keep the entrance from the first render: a parent may re-render before paint and drop it.
  const [initial] = useState(given);
  const motion = given || initial;
  const Icon = icons[o.type] || Compass,
    days = daysLeft(o.deadline);
  const eligible = !o.profile_setup_required && o.evaluation?.verdict === "eligible";
  return (
    <button
      className={"opportunity-card " + (compact ? "compact " : "") + (motion?.className || "")}
      style={motion?.style}
      data-flip={o.id}
      onClick={() => setSelected(o.id)}
    >
      <div className="op-card-top">
        <div className={"type-icon " + o.type}>
          <Icon size={21} />
        </div>
        <div className={"match-score" + (eligible ? " with-ring" : "")}>
          {eligible ? (
            <ScoreRing value={o.evaluation.score} size={15} stroke={2.4} />
          ) : (
            <span className="score-dot" />
          )}
          {o.profile_setup_required
            ? "Profile needed"
            : o.evaluation?.verdict === "eligible"
              ? `${Math.round(o.evaluation.score)}% match`
              : o.evaluation?.verdict === "ineligible"
                ? "Not eligible"
                : "Review details"}
        </div>
      </div>
      <div className="op-type">
        {o.type} <span>·</span> {o.source === "manual" ? "Added by you" : o.source_name || o.source}
      </div>
      <h3>{o.title.replace(/^DEMO - /, "")}</h3>
      <p className="organiser">{o.organiser.replace("FICTIONAL DEMO organiser", "OpportunityRadar Demo")}</p>
      <div className="skill-tags">
        {o.skills.slice(0, 3).map((s) => (
          <span key={s}>{s}</span>
        ))}
        {o.skills.length === 0 && <span>Explore opportunity</span>}
      </div>
      <div className="op-card-bottom">
        <span className={days !== null && days > 0 && days <= 3 ? "urgent" : ""}>
          <Clock3 size={14} />
          {days === null
            ? o.deadline_kind === "rolling"
              ? "Verified rolling applications"
              : o.deadline_date
                ? `${formatDate(o.deadline_date + "T12:00:00", true)} · time unverified`
                : "Check source deadline"
            : days <= 0
              ? "Deadline passed"
              : `${days} days left`}
        </span>
        <ArrowUpRight size={17} className="card-arrow" />
      </div>
      {!compact && o.evaluation && (
        <div className="op-verdict">
          <Status value={o.evaluation.verdict} />
          {!o.is_demo && <span className="live-label">REAL SOURCE</span>}
          {o.is_demo && <span className="demo-tag">DEMO</span>}
        </div>
      )}
    </button>
  );
}
