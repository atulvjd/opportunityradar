import { useRef, useState } from "react";
import { Bell, ArrowRight, CheckCheck, Clock3, FileText, AlertCircle, Inbox } from "lucide-react";
import { pretty, relative } from "../lib/format";
import { Empty, Button, Heading } from "../components/ui";
import { Tabs } from "../components/Tabs";
import { stagger, useFlip } from "../lib/motion";

export function Notifications({ state, find, act, setSelected, setReview, busy }) {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const shown = state.notifications.filter((n) => !unreadOnly || !n.read);
  const list = useRef();
  // When a row leaves the Unread view, the rows below glide up instead of jumping.
  useFlip(list, shown.map((n) => n.id).join("|"));
  async function readAll() {
    for (const n of state.notifications.filter((n) => !n.read)) {
      try {
        await act("notification.read", { notification_id: n.id });
      } catch {
        break;
      }
    }
  }
  return (
    <>
      <Heading
        eyebrow="A NUDGE IN THE RIGHT DIRECTION"
        title="Good to know."
        text="Deadline nudges, new possibilities, and updates that matter."
      >
        <Button
          icon={CheckCheck}
          onClick={readAll}
          disabled={!!busy || !state.notifications.some((n) => !n.read)}
        >
          Mark all read
        </Button>
      </Heading>
      <Tabs
        value={unreadOnly}
        onChange={setUnreadOnly}
        items={[
          [false, "All updates", state.notifications.length],
          [true, "Unread", state.notifications.filter((n) => !n.read).length],
        ]}
      />
      <div className="panel notification-list" ref={list} key={String(unreadOnly)}>
        {shown.map((n, i) => {
          const m = stagger(i);
          const o = find(n.details?.opportunity_id);
          const Icon = /fail|attention/i.test(n.title)
            ? AlertCircle
            : /deadline/i.test(n.title)
              ? Clock3
              : /review/i.test(n.title)
                ? FileText
                : Bell;
          return (
            <article
              key={n.id}
              data-flip={n.id}
              className={"notification-row " + (!n.read ? "unread " : "") + m.className}
              style={m.style}
            >
              <span className="notification-icon">
                <Icon size={20} />
              </span>
              <div>
                <div className="notification-title">
                  <strong>{n.title}</strong>
                  {!n.read && <span className="unread-dot" />}
                </div>
                <p>
                  {o?.title.replace(/^DEMO - /, "") ||
                    n.details?.error ||
                    n.details?.message ||
                    "Your workspace has a new update."}
                </p>
                {n.details?.missing && (
                  <div className="notification-missing">
                    {n.details.missing.map((x) => pretty(x)).join(" · ")}
                  </div>
                )}
                <div className="notification-actions">
                  {n.details?.approval_id && (
                    <button className="text-button" onClick={() => setReview(n.details.approval_id)}>
                      Review packet <ArrowRight size={13} className="nudge" />
                    </button>
                  )}
                  {o && !n.details?.approval_id && (
                    <button className="text-button" onClick={() => setSelected(o.id)}>
                      View opportunity <ArrowRight size={13} className="nudge" />
                    </button>
                  )}
                  {!n.read && (
                    <button
                      className="text-button muted"
                      disabled={!!busy}
                      onClick={() => act("notification.read", { notification_id: n.id }).catch(() => {})}
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
              <time>{relative(n.created_at)}</time>
            </article>
          );
        })}
        {!shown.length && (
          <Empty
            icon={Inbox}
            title="A little peace and quiet."
            text="You’re all caught up. We’ll keep the useful updates here."
          />
        )}
      </div>
    </>
  );
}
