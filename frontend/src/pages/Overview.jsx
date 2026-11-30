import {
  Radar,
  Compass,
  Layers3,
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  CalendarDays,
  Sparkles,
  RefreshCw,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { pretty, relative, daysLeft } from "../lib/format";
import { Badge, Empty, Button, Heading } from "../components/ui";
import { RadarArt } from "../components/RadarArt";
import { OpportunityCard } from "../components/OpportunityCard";
import { stagger, useCountUp } from "../lib/motion";

/** Counts up once when the overview is opened; later data refreshes update it directly. */
function StatValue({ value }) {
  const shown = useCountUp(value);
  return (
    <strong>
      <span aria-hidden="true">{shown.toString().padStart(2, "0")}</span>
      <span className="visually-hidden">{value}</span>
    </strong>
  );
}

export function Overview({
  state,
  opportunities,
  navigate,
  discover,
  busy,
  setSelected,
  setReview,
  pending,
}) {
  const eligible = opportunities.filter((o) => o.evaluation?.verdict === "eligible");
  const picks = eligible.length
    ? eligible
    : opportunities.filter((o) => o.evaluation?.verdict !== "ineligible");
  const upcoming = opportunities
    .filter((o) => o.deadline && daysLeft(o.deadline) > 0 && o.evaluation?.verdict === "eligible")
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  const latest = state.runs.find((r) => r.stage === "completed");
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const dayIndex = (new Date().getDay() + 6) % 7;
  return (
    <>
      <Heading
        eyebrow="YOUR OPPORTUNITY WORKSPACE"
        title={
          <>
            A little closer to what’s next<span className="orange">.</span>
          </>
        }
        text="Your possibilities, priorities, and next steps. All in one place."
      >
        <span className="date-label">
          <CalendarDays size={15} />
          {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      </Heading>
      <section className="overview-hero">
        <div className="hero-copy">
          <span className="hero-kicker">
            <span className="live-dot" /> GOOD THINGS ARE ON YOUR RADAR
          </span>
          <h2>
            Your next chapter
            <br />
            starts with a possibility.
          </h2>
          <p>
            Find what fits. Get a head start on applications.
            <br />
            Make the final call, always.
          </p>
          <div className="hero-actions">
            <Button
              className="primary"
              icon={busy === "discover" ? undefined : Radar}
              busy={busy === "discover"}
              onClick={discover}
            >
              Discover opportunities
            </Button>
            <button className="text-button" onClick={() => navigate("profile")}>
              Refine my profile <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="last-sync">
            <RefreshCw size={12} /> Last discovery {latest ? relative(latest.completed_at) : "not yet run"}
          </div>
        </div>
        <RadarArt />
      </section>
      <div className="stat-grid">
        {[
          [Compass, "On your radar", opportunities.length, "Opportunities discovered", "peach"],
          [CheckCircle2, "A good fit", eligible.length, "Passed your eligibility checks", "mint"],
          [ShieldCheck, "Your move", pending.length, "Application packets to review", "lavender"],
          [
            Layers3,
            "In progress",
            state.applications.filter((a) => !["submitted", "closed"].includes(a.status)).length,
            "Applications getting ready",
            "blue",
          ],
        ].map(([Icon, label, count, caption, tone], i) => {
          const m = stagger(i + 1);
          return (
            <div className={"stat-card " + m.className} style={m.style} key={label}>
              <div className="stat-top">
                <span>{label}</span>
                <span className={"stat-icon " + tone}>
                  <Icon size={17} />
                </span>
              </div>
              <StatValue value={count} />
              <p>{caption}</p>
            </div>
          );
        })}
      </div>
      <div className="overview-columns">
        <div className="overview-left">
          <section>
            <div className="section-heading">
              <div>
                <h2>
                  {eligible.length ? "Picked for your potential" : "Fresh from your sources"}{" "}
                  <span className="tiny-spark">
                    <Sparkles size={15} />
                  </span>
                </h2>
                <p>
                  {eligible.length
                    ? "The strongest fits, with a reason behind every recommendation."
                    : "Real listings to explore. Complete your profile and review source requirements to check your fit."}
                </p>
              </div>
              <button className="text-button" onClick={() => navigate("opportunities")}>
                View all <ArrowRight size={15} />
              </button>
            </div>
            <div className="recommendation-grid">
              {picks.slice(0, 2).map((o, i) => (
                <OpportunityCard
                  key={o.id}
                  opportunity={o}
                  setSelected={setSelected}
                  compact
                  motion={stagger(i + 5)}
                />
              ))}
              {picks.length === 0 && (
                <Empty
                  title="Your next possibility is out there."
                  text="Run discovery or complete your profile to find your fit."
                />
              )}
            </div>
          </section>
          <section className="panel next-step-panel">
            <div className="section-heading">
              <div>
                <h2>A small step, a little momentum.</h2>
                <p>Here’s where a few minutes could make a difference.</p>
              </div>
              <ShieldCheck size={20} className="soft-orange" />
            </div>
            {pending.slice(0, 2).map((a, i) => {
              const o = opportunities.find((o) => o.id === a.opportunity_id);
              const m = stagger(i + 6);
              return (
                <button
                  className={"next-step-row " + m.className}
                  style={m.style}
                  key={a.id}
                  onClick={() => setReview(a.id)}
                >
                  <span className="next-step-icon">
                    <FileText size={18} />
                  </span>
                  <span>
                    <strong>Review your application packet</strong>
                    <small>{o?.title.replace(/^DEMO - /, "")}</small>
                  </span>
                  <Badge tone="amber">Your review</Badge>
                  <ChevronRight size={17} />
                </button>
              );
            })}
            {pending.length === 0 && (
              <div className="all-clear">
                <CheckCircle2 size={20} /> You’re all caught up. New packets will appear here.
              </div>
            )}
          </section>
        </div>
        <aside className="overview-right">
          <section className="panel deadline-panel">
            <div className="section-heading">
              <h2>Coming up soon</h2>
              <CalendarDays size={18} />
            </div>
            <div className="week-strip">
              {days.map((d, i) => (
                <div key={i} className={i === dayIndex ? "today" : ""}>
                  <span>{d}</span>
                  <strong>{new Date(Date.now() + (i - dayIndex) * 86400000).getDate()}</strong>
                  <i />
                </div>
              ))}
            </div>
            {upcoming.slice(0, 3).map((o, i) => (
              <button
                className={"deadline-row " + stagger(i + 5).className}
                style={stagger(i + 5).style}
                key={o.id}
                onClick={() => setSelected(o.id)}
              >
                <span className="deadline-date">
                  <strong>{new Date(o.deadline).getDate()}</strong>
                  <small>{new Date(o.deadline).toLocaleDateString("en-IN", { month: "short" })}</small>
                </span>
                <span>
                  <strong>{o.title.replace(/^DEMO - /, "")}</strong>
                  <small className={daysLeft(o.deadline) <= 3 ? "urgent" : ""}>
                    {daysLeft(o.deadline)} days to go
                  </small>
                </span>
                <ChevronRight size={14} />
              </button>
            ))}
            {!upcoming.length && <p className="muted-note">No verified deadlines coming up yet.</p>}
            <button className="full text-button calendar-link" onClick={() => navigate("applications")}>
              View application tracker <ArrowRight size={14} />
            </button>
          </section>
          <section className="control-card">
            <div className="control-icon">
              <ShieldCheck size={23} />
            </div>
            <h3>Your future. Your call.</h3>
            <p>
              Your agent handles the groundwork. You review every application before anything leaves your
              workspace.
            </p>
            <button className="text-button" onClick={() => navigate("profile")}>
              Manage autonomy <ArrowUpRight size={14} />
            </button>
            <div className="control-bottom">
              <span className="live-dot" />
              {pretty(state.profile.profile.autonomy)} mode enabled
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
