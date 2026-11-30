import { useState } from "react";
import {
  Compass,
  ShieldCheck,
  ArrowRight,
  Clock3,
  MapPin,
  ExternalLink,
  CircleHelp,
  FileText,
  CheckCircle2,
  AlertCircle,
  Zap,
} from "lucide-react";
import { icons } from "../lib/constants";
import { pretty, formatDate, relative } from "../lib/format";
import { Badge, Button } from "../components/ui";
import { Modal } from "../components/Modal";
import { ScoreRing } from "../components/ScoreRing";
import { useCountUp } from "../lib/motion";

/** Overall score: counts up once when the dialog opens, with a matching ring. */
function LargeScore({ value }) {
  const shown = useCountUp(value, 700);
  return (
    <div className="large-score">
      <ScoreRing value={value} size={30} stroke={3} />
      <span aria-hidden="true">{shown}</span>
      <span className="visually-hidden">{value}</span>
      <small>/100</small>
    </div>
  );
}

export function OpportunityDetail({
  opportunity: o,
  close,
  act,
  busy,
  setReview,
  setVerification,
  navigate,
  notice,
}) {
  const Icon = icons[o.type] || Compass;
  const ev = o.evaluation;
  const app = o.application;
  const [working, setWorking] = useState(false);
  async function prepare() {
    setWorking(true);
    try {
      const a = await act(
        "application.prepare",
        { opportunity_id: o.id },
        "Application packet prepared for your review.",
      );
      close();
      setReview(a.approval_id);
    } catch {
    } finally {
      setWorking(false);
    }
  }
  return (
    <Modal title="A closer look" close={close} wide>
      <div className="detail-body">
        <div className="detail-intro">
          <div className={"type-icon large " + o.type}>
            <Icon size={28} />
          </div>
          <div>
            <div className="eyebrow">
              {o.type} · {o.is_demo ? "FICTIONAL DEMO" : o.source}
            </div>
            <h2>{o.title.replace(/^DEMO - /, "")}</h2>
            <p>{o.organiser}</p>
          </div>
        </div>
        <div className="detail-meta">
          <div>
            <Clock3 size={17} />
            <span>
              Application deadline
              <strong>
                {o.deadline
                  ? formatDate(o.deadline)
                  : o.deadline_kind === "rolling"
                    ? "Verified rolling applications"
                    : o.deadline_date
                      ? `${formatDate(o.deadline_date + "T12:00:00")} (date only)`
                      : "Not published / not verified"}
              </strong>
            </span>
          </div>
          <div>
            <Zap size={17} />
            <span>
              Preparation effort
              <strong>{o.effort_hours != null ? `${o.effort_hours} hours` : "Not specified"}</strong>
            </span>
          </div>
          <div>
            <ShieldCheck size={17} />
            <span>
              Eligibility<strong>{ev ? pretty(ev.verdict) : "Not evaluated"}</strong>
            </span>
          </div>
        </div>
        <section className="source-evidence">
          <div className="section-heading">
            <h3>Source information</h3>
            <Badge tone="green">{o.is_demo ? "Demo fixture" : o.source_name || o.source}</Badge>
          </div>
          {o.location && (
            <p>
              <MapPin size={14} />
              {o.location}
            </p>
          )}
          {o.deadline_text && <p>{o.deadline_text}</p>}
          {o.event_end && (
            <p>
              Event ends {formatDate(o.event_end)}. Event end time is separate from the application deadline.
            </p>
          )}
          {o.published_at && <p>Published {formatDate(o.published_at)}</p>}
          <p>
            Fetched {relative(o.last_checked)}
            {o.verified_at
              ? ` · Details reviewed ${relative(o.verified_at)}`
              : " · Eligibility still needs source review"}
          </p>
        </section>
        {o.description && (
          <section>
            <h3>About this opportunity</h3>
            <p className="description">{o.description}</p>
          </section>
        )}
        {ev && (
          <section>
            <div className="section-heading">
              <h3>Why it’s on your radar</h3>
              <LargeScore value={Math.round(ev.score)} />
            </div>
            <div className="score-bars">
              {Object.entries(ev.breakdown).map(([key, value], index) => {
                const max = {
                  skill_and_interest: 30,
                  goal_alignment: 20,
                  benefit: 15,
                  effort_fit: 15,
                  urgency: 10,
                  source_credibility: 10,
                }[key];
                return (
                  <div className="score-row" key={key}>
                    <span>{pretty(key)}</span>
                    <div>
                      <i style={{ width: `${(value / max) * 100}%`, "--i": index }} />
                    </div>
                    <strong>
                      {value}
                      <small>/{max}</small>
                    </strong>
                  </div>
                );
              })}
            </div>
            {ev.failures.length > 0 && (
              <div className="callout danger">
                <AlertCircle size={18} />
                <div>
                  <strong>This opportunity doesn’t meet your constraints</strong>
                  <ul>
                    {ev.failures.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {ev.missing.length > 0 && (
              <div className="callout warning">
                <CircleHelp size={18} />
                <div>
                  <strong>A few things need checking first</strong>
                  <ul>
                    {ev.missing.map((f) => (
                      <li key={f}>
                        {pretty(f).replace("profile · ", "Your ").replace("opportunity · ", "")}
                      </li>
                    ))}
                  </ul>
                  <button
                    className="text-button"
                    onClick={() => {
                      close();
                      navigate("profile");
                    }}
                  >
                    Complete your profile <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
        {o.benefits.length > 0 && (
          <section>
            <h3>What’s in it for you</h3>
            <div className="benefit-list">
              {o.benefits.map((b) => (
                <span key={b}>
                  <CheckCircle2 size={15} />
                  {b}
                </span>
              ))}
            </div>
          </section>
        )}
        {o.requirements.length > 0 && (
          <section>
            <h3>What you’ll need</h3>
            <ul className="simple-list">
              {o.requirements.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>
        )}
        {Object.entries(o.eligibility).filter(([k, v]) => (Array.isArray(v) ? v.length : v != null)).length >
          0 && (
          <section>
            <h3>Source eligibility rules</h3>
            <div className="rule-grid">
              {Object.entries(o.eligibility)
                .filter(([k, v]) => (Array.isArray(v) ? v.length : v != null))
                .map(([k, v]) => (
                  <div key={k}>
                    <span>{pretty(k)}</span>
                    <strong>{Array.isArray(v) ? v.join(", ") : v}</strong>
                  </div>
                ))}
            </div>
          </section>
        )}
        <p className="muted-note">
          Source checked {relative(o.last_checked)}. Always verify the organiser’s current requirements before
          applying.
        </p>
      </div>
      <div className="modal-footer">
        <div className="footer-actions">
          <a className="button" href={o.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={15} />
            Visit source
          </a>
          {!o.is_demo && (
            <Button
              icon={ShieldCheck}
              onClick={() => {
                close();
                setVerification(o);
              }}
            >
              Review source details
            </Button>
          )}
        </div>
        {app ? (
          <Button
            className="primary"
            onClick={() => {
              close();
              setReview(app.approval_id);
            }}
          >
            View application packet <ArrowRight size={16} />
          </Button>
        ) : (
          <Button
            className="primary"
            icon={FileText}
            disabled={ev?.verdict !== "eligible" || o.profile_setup_required}
            busy={working}
            onClick={prepare}
          >
            Prepare application
          </Button>
        )}
      </div>
    </Modal>
  );
}
