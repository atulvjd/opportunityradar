import { useState } from "react";
import {
  ShieldCheck,
  Radio,
  Plus,
  X,
  Clock3,
  Sparkles,
  CircleHelp,
  CheckCircle2,
  AlertCircle,
  Save,
} from "lucide-react";
import { relative } from "../lib/format";
import { Badge, Button, Heading } from "../components/ui";
import { stagger, useFlash } from "../lib/motion";
import { Modal } from "../components/Modal";
import { Presence } from "../components/Presence";

export function SourceHealth({ health, enabled }) {
  if (!enabled) return <div className="source-health paused">Paused</div>;
  if (!health) return <div className="source-health">Waiting for the first fetch</div>;
  return (
    <div className={"source-health " + (health.state === "error" ? "failed" : "")}>
      {health.state === "error" ? (
        <>
          <AlertCircle size={13} />
          <span>{health.error}</span>
        </>
      ) : (
        <>
          <CheckCircle2 size={13} />
          <span>
            {health.items || 0} listings · fetched {relative(health.last_success)}
            {health.cached ? " · using cache" : ""}
            {health.state === "empty" ? " · source returned no matches" : ""}
          </span>
        </>
      )}
    </div>
  );
}

export function SourcesPage({ state, act, busy, discover, system }) {
  const [sources, setSources] = useState(() => state.sources.map((x) => ({ ...x })));
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    id: "",
    kind: "rss",
    url: "",
    credibility: 0.8,
    enabled: true,
    min_interval_hours: 6,
  });
  const [saved, flashSaved] = useFlash();
  async function save() {
    try {
      await act("sources.update", { sources }, "Sources saved. Your next discovery will use these settings.");
      flashSaved();
    } catch {}
  }
  return (
    <>
      <Heading
        eyebrow="FOLLOW THE RIGHT SIGNALS"
        title="Where possibilities begin."
        text="Choose the sources your radar checks. Good information makes better decisions."
      >
        <Button icon={Plus} onClick={() => setAdding(true)}>
          Add a source
        </Button>
      </Heading>
      <div className="source-list">
        {sources.map((s, i) => (
          <section
            className={"panel source-card " + stagger(i).className}
            style={stagger(i).style}
            key={s.id}
          >
            <span className={"source-symbol " + (s.kind === "demo" ? "demo" : "")}>
              <Radio size={23} />
            </span>
            <div className="source-description">
              <div className="source-title">
                <h2>
                  {s.name ||
                    (s.kind === "demo"
                      ? "Demo opportunities"
                      : s.kind === "remotive"
                        ? "Remotive internships"
                        : s.id)}
                </h2>
                <Badge tone={s.kind === "demo" ? "amber" : "neutral"}>
                  {s.kind === "demo" ? "Fictional data" : s.kind.toUpperCase()}
                </Badge>
              </div>
              <p>
                {s.kind === "demo"
                  ? "Six sample opportunities to explore your workspace safely."
                  : s.kind === "remotive"
                    ? "Public remote internship listings. Deadlines and eligibility need verification."
                    : s.url}
              </p>
              <SourceHealth
                health={(state.source_health || []).find((h) => h.id === s.id)}
                enabled={s.enabled}
              />
              <div className="source-meta">
                <span>
                  <Clock3 size={13} />
                  At least {s.min_interval_hours || 6} hours between fetches
                </span>
                <span>
                  <ShieldCheck size={13} />
                  {Math.round((s.credibility ?? 0.8) * 100)}% source credibility
                </span>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={s.enabled}
              aria-label={`Enable ${s.id}`}
              className={"switch " + (s.enabled ? "on" : "")}
              onClick={() =>
                setSources(sources.map((x, index) => (index === i ? { ...x, enabled: !x.enabled } : x)))
              }
            >
              <i />
            </button>
            {s.kind !== "demo" && (
              <button
                className="icon-button"
                aria-label={`Remove ${s.id}`}
                onClick={() => setSources(sources.filter((_, index) => index !== i))}
              >
                <X size={16} />
              </button>
            )}
          </section>
        ))}
      </div>
      <div className="source-save">
        <p>
          <CircleHelp size={16} />
          Keep at least one source enabled. New settings take effect after saving.
        </p>
        <Button className="primary" icon={Save} busy={busy === "sources.update"} done={saved} onClick={save}>
          Save source settings
        </Button>
      </div>
      <section className="panel source-info">
        <div>
          <ShieldCheck size={24} />
          <h3>Accuracy over assumptions.</h3>
          <p>
            RSS feeds rarely include verified application deadlines or complete eligibility. Your agent flags
            missing details for review rather than treating you as eligible.
          </p>
        </div>
        <div>
          <Sparkles size={24} />
          <h3>
            {system.ai_configured
              ? "Your AI assistant is configured."
              : "A clear starting point, with or without AI."}
          </h3>
          <p>
            {system.ai_configured
              ? `The configured ${system.model} model can help with drafts when you give consent in My profile.`
              : "Truthful starter templates work out of the box. Enable the optional local model using the setup guide for AI-assisted drafts."}
          </p>
        </div>
      </section>
      <Presence show={adding}>
        {adding && (
          <Modal title="Add a discovery source" close={() => setAdding(false)}>
            <form
              className="modal-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (sources.some((s) => s.id === form.id)) return;
                setSources([...sources, form]);
                setAdding(false);
                setForm({
                  id: "",
                  kind: "rss",
                  url: "",
                  credibility: 0.8,
                  enabled: true,
                  min_interval_hours: 6,
                });
              }}
            >
              <label className="field">
                <span>Source ID</span>
                <input
                  value={form.id}
                  onChange={(e) => setForm({ ...form, id: e.target.value })}
                  pattern="[a-zA-Z0-9_-]+"
                  required
                  placeholder="college-events"
                />
                {sources.some((s) => s.id === form.id) && (
                  <small className="urgent">Choose a unique source ID.</small>
                )}
              </label>
              <label className="field">
                <span>Source format</span>
                <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                  <option value="rss">RSS / Atom feed</option>
                  <option value="json">Structured JSON opportunities</option>
                  <option value="remotive">Remotive API</option>
                  <option value="greenhouse">Employer internships (Greenhouse)</option>
                  <option value="devpost">Devpost hackathons</option>
                  <option value="hackerearth">HackerEarth challenges</option>
                </select>
              </label>
              <label className="field">
                <span>HTTPS feed URL</span>
                <input
                  type="url"
                  pattern="https://.*"
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  required
                  placeholder="https://your-source.org/feed"
                />
              </label>
              <label className="field">
                <span>Source credibility · {Math.round(form.credibility * 100)}%</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={form.credibility}
                  onChange={(e) => setForm({ ...form, credibility: Number(e.target.value) })}
                />
                <small>How much do you trust this organiser or listing?</small>
              </label>
              <div className="callout info">
                <CircleHelp size={17} />
                <span>
                  Use official feeds and respect each source’s access terms. You’ll still need to save the
                  updated source settings.
                </span>
              </div>
              <Button className="primary full" type="submit" disabled={sources.some((s) => s.id === form.id)}>
                Add to sources
              </Button>
            </form>
          </Modal>
        )}
      </Presence>
    </>
  );
}
