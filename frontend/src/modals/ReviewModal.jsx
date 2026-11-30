import { useEffect, useRef, useState } from "react";
import {
  ShieldCheck,
  ArrowRight,
  ExternalLink,
  CircleHelp,
  FileText,
  Download,
  CheckCircle2,
  AlertCircle,
  Save,
} from "lucide-react";
import { relative } from "../lib/format";
import { errorText } from "../lib/api";
import { prefersReducedMotion, useFlash } from "../lib/motion";
import { Badge, Status, Empty, Button } from "../components/ui";
import { Modal } from "../components/Modal";

export function ReviewModal({ approval, state, find, close, act, busy, notice, setReview }) {
  const o = approval && find(approval.opportunity_id);
  const app = state.applications.find((a) => a.opportunity_id === approval?.opportunity_id);
  const [draft, setDraft] = useState(app?.draft.text || ""),
    [confirmed, setConfirmed] = useState(false),
    [evidence, setEvidence] = useState(""),
    [task, setTask] = useState("");
  // Optimistic checklist: index -> pending value while saving; rolled back on failure.
  const [ticks, setTicks] = useState({}),
    [failed, setFailed] = useState(null);
  const [saved, flashSaved] = useFlash();
  const approvedHere = useRef(false);
  const submissionRef = useRef();
  useEffect(() => {
    setDraft(app?.draft.text || "");
    setConfirmed(false);
  }, [approval?.id, app?.draft.text]);
  // After a confirmed approval, bring the newly revealed next step into view.
  useEffect(() => {
    if (approvedHere.current && app?.status === "ready_for_manual_submission") {
      approvedHere.current = false;
      submissionRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "nearest",
      });
    }
  }, [app?.status]);
  if (!approval || !app)
    return (
      <Modal title="Packet unavailable" close={close}>
        <Empty title="This packet has changed." text="Close this view and refresh your tracker." />
      </Modal>
    );
  const current = app.approval_id === approval.id,
    pending = approval.status === "pending" && current,
    edited = draft !== app.draft.text;
  const checklist = app.checklist.map((item, index) =>
    index in ticks ? { ...item, done: ticks[index], saving: true } : item,
  );
  async function perform(name, fn) {
    setTask(name);
    try {
      await fn();
    } catch {
    } finally {
      setTask("");
    }
  }
  function tick(index, done) {
    if (task) return; // one save at a time; the checkboxes are also disabled meanwhile
    setFailed(null);
    setTicks({ [index]: done });
    perform("checklist", async () => {
      try {
        await act("application.checklist", { opportunity_id: app.id, index, done });
      } catch (e) {
        // Roll back; act() has already shown the server's error message. The tint clears on a
        // timer, since animationend never fires under reduced motion.
        setFailed(index);
        setTimeout(() => setFailed((current) => (current === index ? null : current)), 1600);
        throw e;
      } finally {
        setTicks({});
      }
    });
  }
  async function download() {
    const content = `${o?.title}\n\n${draft}\n\nAPPLICATION CHECKLIST\n${app.checklist.map((x) => `[${x.done ? "x" : " "}] ${x.label}`).join("\n")}\n\nSource: ${o?.url}\nDeadline: ${o?.deadline}\n\nDraft only. Review all statements before use.`;
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "opportunityradar-application.txt";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <Modal title="Your application packet" close={close} wide>
      <div className="detail-body">
        <div className="packet-title">
          <div>
            <div className="eyebrow">
              {o?.type} · {o?.is_demo ? "FICTIONAL DEMO" : "YOUR WORKSPACE"}
            </div>
            <h2>{o?.title.replace(/^DEMO - /, "")}</h2>
          </div>
          <Status value={approval.status} />
        </div>
        {!current && (
          <div className="callout warning">
            <AlertCircle size={18} />
            <span>
              This review has been superseded.{" "}
              <button className="text-button" onClick={() => setReview(app.approval_id)}>
                Open the current packet <ArrowRight size={14} />
              </button>
            </span>
          </div>
        )}
        <section>
          <div className="section-heading">
            <h3>One step at a time</h3>
            <span className="muted-note">
              {checklist.filter((c) => c.done).length} of {checklist.length} complete
            </span>
          </div>
          <div className="check-meter" aria-hidden="true">
            <i
              style={{
                transform: `scaleX(${checklist.length ? checklist.filter((c) => c.done).length / checklist.length : 0})`,
              }}
            />
          </div>
          <div className="checklist">
            {checklist.map((item, index) => (
              <label
                key={item.label}
                className={
                  (item.done ? "done" : "") +
                  (item.saving ? " saving" : "") +
                  (failed === index ? " failed" : "")
                }
                aria-busy={item.saving || undefined}
              >
                <input
                  type="checkbox"
                  checked={item.done}
                  disabled={!!task || app.status === "closed" || !current}
                  onChange={(e) => tick(index, e.target.checked)}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </section>
        <section>
          <div className="section-heading">
            <h3>Make the introduction yours</h3>
            <Badge tone={app.draft.provider === "ollama" ? "lavender" : "neutral"}>
              {app.draft.provider === "ollama"
                ? "AI-assisted draft"
                : app.draft.provider === "user_edited"
                  ? "Edited by you"
                  : "Starter draft"}
            </Badge>
          </div>
          <textarea
            className="draft-editor"
            aria-label="Application draft"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={!pending}
            minLength={20}
            maxLength={8000}
          />
          <div className="draft-tools">
            <span>{draft.length} characters</span>
            <div>
              <Button icon={Download} onClick={download}>
                Download packet
              </Button>
              {pending && (
                <Button
                  icon={Save}
                  disabled={!edited || draft.length < 20}
                  busy={task === "edit"}
                  done={saved && !edited}
                  onClick={() =>
                    perform("edit", async () => {
                      const result = await act(
                        "approval.decide",
                        { approval_id: approval.id, decision: "edit", draft_text: draft },
                        "Draft saved. Review the updated packet before approving.",
                      );
                      flashSaved();
                      setReview(result.id);
                    })
                  }
                >
                  Save changes
                </Button>
              )}
            </div>
          </div>
          <div className="callout info">
            <CircleHelp size={17} />
            <span>{app.draft.warning}</span>
          </div>
        </section>
        <section>
          <div className="section-heading">
            <h3>Your application documents</h3>
            <Badge tone="green">Stored locally</Badge>
          </div>
          {(state.documents || [])
            .filter((d) => d.application_id === app.id)
            .map((d) => (
              <div className="document-row" key={d.id}>
                <FileText size={19} />
                <span>
                  {d.filename}
                  <small>
                    {Math.max(1, Math.round(d.size / 1024))} KB · added {relative(d.created_at)}
                  </small>
                </span>
                <a href={"/ui/documents/" + d.id} download>
                  <Download size={14} />
                  Download
                </a>
              </div>
            ))}
          {!(state.documents || []).some((d) => d.application_id === app.id) && (
            <p className="muted-note">
              Keep your resume and supporting documents with this application. Files stay in your local
              workspace.
            </p>
          )}
          <div className="document-upload">
            <label>
              Attach a PDF, DOCX, or text file (up to 10 MB)
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                disabled={!!task || !current || app.status === "closed"}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 10 * 1024 * 1024) {
                    notice("Documents must be smaller than 10 MB.", true);
                    e.target.value = "";
                    return;
                  }
                  setTask("upload");
                  try {
                    const r = await fetch("/ui/documents/" + app.id, {
                      method: "POST",
                      headers: { "X-Radar-UI": "1", "X-File-Name": encodeURIComponent(file.name) },
                      body: file,
                      credentials: "same-origin",
                    });
                    const payload = await r.json();
                    if (!r.ok) throw new Error(errorText(payload));
                    await act("snapshot", {}, "Document attached locally. Nothing has been shared.");
                  } catch (err) {
                    notice(err.message, true);
                  } finally {
                    setTask("");
                    e.target.value = "";
                  }
                }}
              />
            </label>
            {task === "upload" && <span className="muted-note">Attaching document…</span>}
          </div>
        </section>
        <section>
          <h3>Your approved facts</h3>
          {app.draft.facts_used.length ? (
            <ul className="simple-list">
              {app.draft.facts_used.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : (
            <p className="muted-note">No facts added yet. Add verified details in My profile.</p>
          )}
        </section>
        {pending && (
          <label className={"review-confirm" + (confirmed ? " checked" : "")}>
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            <span>
              I’ve checked the facts, replaced placeholders, and reviewed the requirements and personal
              information in this packet.
            </span>
          </label>
        )}
        {app.status === "ready_for_manual_submission" && current && (
          <section className="submission-box" ref={submissionRef}>
            <h3>Your packet is ready. The next step is yours.</h3>
            <p>Open the organiser’s portal, complete the application, then record your confirmation here.</p>
            <a className="button" href={o?.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={15} />
              Open application source
            </a>
            <label className="field">
              <span>Submission confirmation</span>
              <input
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                placeholder="Confirmation reference or a note from your manual submission"
                minLength={5}
                maxLength={2000}
              />
            </label>
            <Button
              className="primary"
              icon={CheckCircle2}
              disabled={evidence.trim().length < 5}
              busy={task === "submit"}
              onClick={() =>
                perform("submit", async () => {
                  await act(
                    "application.status",
                    { opportunity_id: app.id, status: "submitted", evidence },
                    "Manual submission recorded. Good luck!",
                  );
                  close();
                })
              }
            >
              Record my submission
            </Button>
          </section>
        )}
        {app.status === "submitted" && (
          <div className="callout success">
            <CheckCircle2 size={18} />
            <div>
              <strong>Submission recorded</strong>
              <p>{app.submission_evidence}</p>
            </div>
          </div>
        )}
      </div>
      <div className="modal-footer">
        <Button onClick={close}>Close</Button>
        {pending && (
          <div className="footer-actions">
            <Button
              className="danger-button"
              disabled={!!task}
              busy={task === "reject"}
              onClick={() =>
                perform("reject", async () => {
                  await act(
                    "approval.decide",
                    { approval_id: approval.id, decision: "reject" },
                    "Packet closed and reminders stopped.",
                  );
                  close();
                })
              }
            >
              Reject packet
            </Button>
            <Button
              className="primary"
              icon={ShieldCheck}
              busy={task === "approve"}
              disabled={!confirmed || edited || !!task}
              onClick={() =>
                perform("approve", async () => {
                  approvedHere.current = true;
                  try {
                    await act(
                      "approval.decide",
                      { approval_id: approval.id, decision: "approve", confirmed_review: true },
                      "Packet approved for manual use. Nothing has been submitted.",
                    );
                  } catch (e) {
                    approvedHere.current = false;
                    throw e;
                  }
                })
              }
            >
              Approve for manual use
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
