import { useState } from "react";
import { ShieldCheck, ArrowRight, Clock3, FileText } from "lucide-react";
import { relative } from "../lib/format";
import { Badge, Status, Empty, Button, Heading } from "../components/ui";
import { Tabs } from "../components/Tabs";
import { stagger } from "../lib/motion";

export function Approvals({ state, pending, find, setReview }) {
  const [history, setHistory] = useState(false);
  const shown = history ? state.approvals.filter((a) => a.status !== "pending") : pending;
  return (
    <>
      <Heading
        eyebrow="YOU’RE IN THE DRIVER’S SEAT"
        title="A moment for your judgment."
        text="Review the groundwork. Make it your own. Decide what goes next."
      />
      <div className="approval-explainer">
        <span className="control-icon">
          <ShieldCheck size={24} />
        </span>
        <div>
          <h3>Nothing gets submitted without you.</h3>
          <p>
            Approval makes a packet ready for your manual use. You still complete the organiser’s application
            yourself.
          </p>
        </div>
        <Badge tone="green">Human in the loop</Badge>
      </div>
      <Tabs
        value={history}
        onChange={setHistory}
        items={[
          [false, "Needs your review", pending.length],
          [true, "Past decisions", state.approvals.length - pending.length],
        ]}
      />
      <div className="approval-list" key={String(history)}>
        {shown.map((a, i) => {
          const o = find(a.opportunity_id);
          const m = stagger(i);
          return (
            <article className={"panel approval-item " + m.className} style={m.style} key={a.id}>
              <div className="approval-item-top">
                <span className="file-icon">
                  <FileText size={22} />
                </span>
                <Status value={a.status} />
              </div>
              <div className="eyebrow">APPLICATION PACKET</div>
              <h2>{o?.title.replace(/^DEMO - /, "") || "Application"}</h2>
              <p>
                {a.status === "pending"
                  ? "Your checklist and draft are ready. A few minutes of review could be your next big step."
                  : a.reason || a.summary}
              </p>
              <div className="approval-item-bottom">
                <span>
                  <Clock3 size={14} />
                  {relative(a.created_at)}
                </span>
                <Button className={a.status === "pending" ? "primary" : ""} onClick={() => setReview(a.id)}>
                  View packet <ArrowRight size={15} className="nudge" />
                </Button>
              </div>
            </article>
          );
        })}
        {!shown.length && (
          <Empty
            icon={ShieldCheck}
            title={history ? "A clean slate." : "You’re all caught up."}
            text={
              history
                ? "Your past approval decisions will appear here."
                : "We’ll bring new application packets here when they’re ready."
            }
          />
        )}
      </div>
    </>
  );
}
