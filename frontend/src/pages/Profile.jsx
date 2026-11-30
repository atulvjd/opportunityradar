import { useState } from "react";
import {
  Radar,
  Compass,
  ShieldCheck,
  UserRound,
  Sparkles,
  FileText,
  Download,
  CheckCircle2,
  Save,
  Bookmark,
  Zap,
  PencilLine,
} from "lucide-react";
import { Button, Heading } from "../components/ui";
import { useFlash } from "../lib/motion";

export function ProfilePage({ state, system, act, discover, busy }) {
  const [form, setForm] = useState(() => ({
    ...state.profile.profile,
    skills: state.profile.profile.skills.join(", "),
    interests: state.profile.profile.interests.join(", "),
    goals: state.profile.profile.goals.join(", "),
    approved_facts: state.profile.profile.approved_facts.join("\n"),
  }));
  const [saving, setSaving] = useState(false);
  const [saved, flashSaved] = useFlash();
  const set = (k, v) => setForm((s) => ({ ...s, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    const payload = { ...form };
    for (const key of ["skills", "interests", "goals"])
      payload[key] = form[key]
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    payload.approved_facts = form.approved_facts
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);
    for (const k of ["year", "age"]) payload[k] = form[k] === "" || form[k] == null ? null : Number(form[k]);
    for (const k of ["hours_per_week", "min_lead_hours", "min_score"]) payload[k] = Number(form[k]);
    for (const k of ["degree", "branch", "citizenship", "location"]) payload[k] = form[k]?.trim() || null;
    setSaving(true);
    try {
      await act("profile.update", payload, "Profile saved. Refresh discovery to update your matches.");
      flashSaved();
    } catch {
    } finally {
      setSaving(false);
    }
  }
  const input = (key, label, type = "text", hint, bounds = {}) => (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={form[key] ?? ""} onChange={(e) => set(key, e.target.value)} {...bounds} />
      {hint && <small>{hint}</small>}
    </label>
  );
  return (
    <>
      <Heading
        eyebrow="LET’S MAKE IT PERSONAL"
        title="A profile with possibility."
        text="The better we know your direction, the better we can help you get there."
      />
      <form className="profile-layout" onSubmit={submit}>
        <div className="profile-main">
          {state.archived_documents?.length > 0 && (
            <section className="panel form-panel">
              <div className="section-heading">
                <div>
                  <h2>Your retained documents</h2>
                  <p>
                    Attachments from earlier demo applications are kept locally and remain available here.
                  </p>
                </div>
                <FileText size={20} />
              </div>
              {state.archived_documents.map((d) => (
                <div className="document-row" key={d.id}>
                  <FileText size={18} />
                  <span>
                    {d.filename}
                    <small>Archived workspace attachment</small>
                  </span>
                  <a href={"/ui/documents/" + d.id} download>
                    <Download size={14} />
                    Download
                  </a>
                </div>
              ))}
            </section>
          )}
          <section className="panel form-panel">
            <div className="section-heading">
              <div>
                <h2>The essentials</h2>
                <p>A few details help us check your eligibility.</p>
              </div>
              <UserRound size={21} />
            </div>
            <div className="form-grid">
              {input("name", "Your name", "text", null, { required: true, maxLength: 120 })}
              {input("location", "Location", "text", "Use the country or location required by your sources.")}
              {input("degree", "Degree", "text", "For example, BTech or MSc")}
              {input("branch", "Branch / field of study")}
              {input("year", "Year of study", "number", null, { min: 1, max: 10 })}
              {input("age", "Age", "number", null, { min: 13, max: 100 })}
              {input("citizenship", "Citizenship")}
            </div>
          </section>
          <section className="panel form-panel">
            <div className="section-heading">
              <div>
                <h2>What gets you going?</h2>
                <p>Your strengths, interests, and the direction you want to grow.</p>
              </div>
              <Sparkles size={21} />
            </div>
            <div className="form-grid">
              <div className="span-two">
                {input(
                  "skills",
                  "Skills",
                  "text",
                  "Separate with commas, e.g. python, machine learning, javascript",
                )}
              </div>
              <div className="span-two">
                {input(
                  "interests",
                  "Interests",
                  "text",
                  "Separate with commas, e.g. ai, research, hackathon",
                )}
              </div>
              <div className="span-two">
                {input("goals", "Goals", "text", "Separate with commas, e.g. career, learning, funding")}
              </div>
              {input("hours_per_week", "Hours available per week", "number", null, {
                min: 0,
                max: 100,
                step: 0.5,
              })}
              {input(
                "min_lead_hours",
                "Minimum preparation window (hours)",
                "number",
                "Skip deadlines that are too close.",
                { min: 0, max: 720 },
              )}
            </div>
          </section>
          <section className="panel form-panel">
            <div className="section-heading">
              <div>
                <h2>Your story, in your words</h2>
                <p>Only these approved facts are used in your application drafts.</p>
              </div>
              <PencilLine size={21} />
            </div>
            <label className="field">
              <span>Verified facts for your drafts</span>
              <textarea
                rows={5}
                value={form.approved_facts}
                onChange={(e) => set("approved_facts", e.target.value)}
                placeholder="One true statement per line. For example: I am a third-year Computer Science student."
              />
              <small>
                Include only statements you can stand behind. Leave private details out unless they’re
                necessary.
              </small>
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={form.llm_consent}
                onChange={(e) => set("llm_consent", e.target.checked)}
              />
              <span>
                Allow my approved facts to be used by the configured AI model for draft generation.
                <small>
                  {system.ai_configured
                    ? `Your configured model: ${system.model}. Every draft still needs your review.`
                    : "No AI model is configured yet. Starter templates are used until you enable a local model."}
                </small>
              </span>
            </label>
          </section>
        </div>
        <aside className="profile-side">
          <section className="panel form-panel">
            <div className="section-heading">
              <h2>You set the pace.</h2>
              <ShieldCheck size={20} />
            </div>
            <p className="muted-note">Choose how much groundwork your agent handles.</p>
            <div className="autonomy-options">
              {[
                ["assist", "Assist", "Recommend opportunities. I’ll trigger preparation myself.", Compass],
                [
                  "balanced",
                  "Balanced",
                  "Prepare drafts, checklists, and reminders automatically.",
                  ShieldCheck,
                ],
                ["proactive", "Proactive", "Prepare packets and handoff links for manual application.", Zap],
              ].map(([id, label, caption, Icon]) => (
                <label key={id} className={form.autonomy === id ? "chosen" : ""}>
                  <input
                    type="radio"
                    name="autonomy"
                    checked={form.autonomy === id}
                    onChange={() => set("autonomy", id)}
                  />
                  <Icon size={19} />
                  <span>
                    <strong>{label}</strong>
                    <small>{caption}</small>
                  </span>
                  {form.autonomy === id && <CheckCircle2 size={16} className="chosen-check" />}
                </label>
              ))}
            </div>
            {input(
              "min_score",
              "Minimum match score",
              "number",
              "Auto-prepare eligible opportunities scoring at least this much.",
              { min: 0, max: 100 },
            )}
            <div className="callout info">
              <ShieldCheck size={17} />
              <span>At every level, submitting applications and sharing information stay in your hands.</span>
            </div>
            <Button type="submit" className="primary full" icon={Save} busy={saving} done={saved}>
              Save my profile
            </Button>
            <Button type="button" className="full" icon={Radar} onClick={discover} busy={busy === "discover"}>
              Refresh my matches
            </Button>
          </section>
          <div className="profile-note">
            <Bookmark size={19} />
            <p>Good profiles evolve. Come back as your interests, skills, and goals change.</p>
          </div>
        </aside>
      </form>
    </>
  );
}
