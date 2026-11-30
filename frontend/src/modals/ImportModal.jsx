import { useState } from "react";
import { ShieldCheck, ExternalLink, CircleHelp } from "lucide-react";
import { pretty } from "../lib/format";
import { Button } from "../components/ui";
import { Modal } from "../components/Modal";

export function ImportModal({ close, act, existing }) {
  const original = existing?.opportunity || {};
  const localDeadline = original.deadline
    ? new Date(
        new Date(original.deadline).getTime() - new Date(original.deadline).getTimezoneOffset() * 60000,
      )
        .toISOString()
        .slice(0, 16)
    : "";
  const [form, setForm] = useState({
    title: original.title || "",
    type: original.type || "hackathon",
    organiser: original.organiser || "",
    url: original.url || "",
    deadline: localDeadline,
    deadline_kind: original.deadline_kind || "unknown",
    eligibility_verified: original.eligibility_verified || false,
    skills: (original.skills || []).join(", "),
    interests: (original.interests || []).join(", "),
    goals: (original.goals || []).join(", "),
    benefits: (original.benefits || []).join(", "),
    effort_hours: original.effort_hours ?? "",
    requirements: (original.requirements || []).join("\n"),
    degree: (original.eligibility?.degree || []).join(", "),
    citizenship: (original.eligibility?.citizenship || []).join(", "),
    branch: (original.eligibility?.branch || []).join(", "),
    location: (original.eligibility?.location || []).join(", "),
    year_min: original.eligibility?.year_min ?? "",
    year_max: original.eligibility?.year_max ?? "",
    age_min: original.eligibility?.age_min ?? "",
    age_max: original.eligibility?.age_max ?? "",
  });
  const [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((s) => ({ ...s, [k]: v }));
  const split = (v) =>
    v
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
  const field = (key, label, type = "text", extra = {}) => (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={form[key]} onChange={(e) => set(key, e.target.value)} {...extra} />
    </label>
  );
  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const data = {
        ...original,
        title: form.title,
        type: form.type,
        organiser: form.organiser,
        url: form.url,
        deadline:
          form.deadline_kind === "fixed" && form.deadline ? new Date(form.deadline).toISOString() : null,
        deadline_kind: form.deadline_kind,
        deadline_date: form.deadline_kind === "unknown" ? original.deadline_date || null : null,
        eligibility_verified: form.eligibility_verified,
        eligibility: {},
        skills: split(form.skills),
        interests: split(form.interests),
        goals: split(form.goals),
        benefits: split(form.benefits),
        effort_hours: form.effort_hours === "" ? null : Number(form.effort_hours),
        requirements: form.requirements
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
      };
      for (const key of ["degree", "citizenship", "branch", "location"])
        if (form[key]) data.eligibility[key] = split(form[key]);
      for (const key of ["year_min", "year_max", "age_min", "age_max"])
        if (form[key] !== "") data.eligibility[key] = Number(form[key]);
      await act(
        existing ? "opportunity.verify" : "opportunity.import",
        existing ? { opportunity_id: existing.id, opportunity: data } : data,
        existing
          ? "Source details reviewed and saved. Your eligibility has been re-evaluated."
          : "Opportunity added and evaluated against your profile.",
        { inlineError: true },
      );
      close();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <Modal title={existing ? "Review live opportunity details" : "Add an opportunity"} close={close} wide>
      <form className="modal-form" onSubmit={submit}>
        <p className="muted-note">
          Check the organiser’s original page and record its current requirements. Missing information stays
          unverified until you confirm it.
        </p>
        {existing && (
          <div className="callout info">
            <CircleHelp size={17} />
            <div>
              <strong>Original source information</strong>
              <p>{original.deadline_text || "No deadline was published in this feed."}</p>
              <a className="text-button" href={original.url} target="_blank" rel="noopener noreferrer">
                Open the source to check the rules <ExternalLink size={14} />
              </a>
            </div>
          </div>
        )}
        <div className="form-grid">
          <div className="span-two">
            {field("title", "Opportunity title", "text", { required: true, maxLength: 500 })}
          </div>
          {field("organiser", "Organiser", "text", { required: true })}
          <label className="field">
            <span>Opportunity type</span>
            <select value={form.type} onChange={(e) => set("type", e.target.value)}>
              {[
                "internship",
                "hackathon",
                "scholarship",
                "fellowship",
                "competition",
                "research",
                "opportunity",
              ].map((x) => (
                <option key={x} value={x}>
                  {pretty(x)}
                </option>
              ))}
            </select>
          </label>
          <div className="span-two">
            {field("url", "Official source link", "url", {
              required: true,
              readOnly: !!existing,
              placeholder: "https://organiser.org/opportunity",
            })}
          </div>
          <label className="field">
            <span>Application deadline</span>
            <select value={form.deadline_kind} onChange={(e) => set("deadline_kind", e.target.value)}>
              <option value="unknown">Not yet verified</option>
              <option value="fixed">Exact closing date and time</option>
              <option value="rolling">Verified open, rolling applications</option>
            </select>
          </label>
          {form.deadline_kind === "fixed" ? (
            field(
              "deadline",
              `Closing time (${Intl.DateTimeFormat().resolvedOptions().timeZone})`,
              "datetime-local",
              { required: true },
            )
          ) : (
            <p className="muted-note">
              {form.deadline_kind === "rolling"
                ? "Choose rolling only after verifying that applications are open without a fixed closing date. No deadline reminders will be invented."
                : "A date-only listing still needs its closing time and timezone checked. Missing deadlines are never guessed."}
            </p>
          )}
          {field("effort_hours", "Preparation effort (hours)", "number", { min: 0, step: 0.5 })}
          {field("skills", "Skills mentioned", "text", { placeholder: "python, machine learning" })}
          {field("interests", "Topics and interests", "text", { placeholder: "ai, research" })}
          {field("goals", "Goals it supports", "text", { placeholder: "career, learning, funding" })}
          {field("benefits", "Published benefits", "text", {
            placeholder: "Use only benefits stated by the source",
          })}
          <div className="span-two">
            <label className="field">
              <span>Application requirements</span>
              <textarea
                rows={3}
                value={form.requirements}
                onChange={(e) => set("requirements", e.target.value)}
                placeholder="One requirement per line"
              />
            </label>
          </div>
        </div>
        <section>
          <div className="section-heading">
            <div>
              <h2>Who can apply?</h2>
              <p>Record every mandatory restriction. Separate alternative allowed values with commas.</p>
            </div>
          </div>
          <div className="form-grid">
            {field("degree", "Allowed degrees", "text", { placeholder: "e.g. BTech, MSc" })}
            {field("citizenship", "Allowed citizenships", "text", { placeholder: "e.g. India" })}
            {field("branch", "Allowed fields of study", "text", { placeholder: "e.g. Computer Science" })}
            {field("location", "Allowed locations", "text", { placeholder: "e.g. India" })}
            {field("age_min", "Minimum age", "number", { min: 0, max: 100 })}
            {field("age_max", "Maximum age", "number", { min: 0, max: 100 })}
            {field("year_min", "Minimum year of study", "number", { min: 1, max: 10 })}
            {field("year_max", "Maximum year of study", "number", { min: 1, max: 10 })}
          </div>
        </section>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={form.eligibility_verified}
            onChange={(e) => set("eligibility_verified", e.target.checked)}
          />
          <span>
            I checked the organiser’s complete eligibility criteria and recorded every mandatory restriction
            above.
            <small>
              If there are requirements you haven’t confirmed, leave this unchecked. Source changes will
              require a fresh review.
            </small>
          </span>
        </label>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <Button className="primary full" type="submit" busy={saving} icon={ShieldCheck}>
          {existing ? "Save reviewed details" : "Add and evaluate opportunity"}
        </Button>
      </form>
    </Modal>
  );
}
