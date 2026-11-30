import { useState } from "react";
import { Activity, Search, CircleDot } from "lucide-react";
import { pretty, formatDate, relative } from "../lib/format";
import { Empty, Heading } from "../components/ui";
import { stagger } from "../lib/motion";

export function ActivityPage({ state }) {
  const [search, setSearch] = useState("");
  const shown = state.activity.filter((a) =>
    `${a.action} ${JSON.stringify(a.details)}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <Heading
        eyebrow="NOTHING BEHIND THE CURTAIN"
        title="A little transparency goes a long way."
        text="Every decision, every update, and the reasoning along the way."
      />
      <div className="search-input activity-search">
        <Search size={17} />
        <input
          aria-label="Search activity"
          placeholder="Search decisions and actions…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="panel activity-panel">
        {shown.map((a, i) => (
          <div className={"activity-row " + stagger(i).className} style={stagger(i).style} key={a.id}>
            <span className={"activity-marker " + (/fail|invalidat/.test(a.action) ? "warn" : "")}>
              <CircleDot size={16} />
            </span>
            <div>
              <strong>{pretty(a.action)}</strong>
              <p>
                {a.details?.verdict
                  ? `${pretty(a.details.verdict)} · ${a.details.score}% match · ${pretty(a.details.next_action)}`
                  : a.details?.reason ||
                    a.details?.message ||
                    (a.details?.source_ids
                      ? `Sources: ${a.details.source_ids.join(", ")}`
                      : a.details?.autonomy
                        ? `Autonomy: ${a.details.autonomy}`
                        : a.details?.count != null
                          ? `${a.details.count} opportunities processed`
                          : a.details?.draft_provider
                            ? `Draft prepared using ${a.details.draft_provider}`
                            : "Workspace updated.")}
                <span className="activity-time">
                  {new Date(a.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} ·{" "}
                  {formatDate(a.at, true)}
                </span>
              </p>
              <details>
                <summary>View details</summary>
                <pre>{JSON.stringify(a.details, null, 2)}</pre>
              </details>
            </div>
            <span className="activity-relative">{relative(a.at)}</span>
          </div>
        ))}
        {!shown.length && (
          <Empty
            icon={Activity}
            title="No activity to show."
            text="Your agent’s decisions will appear here as you use the workspace."
          />
        )}
      </div>
      <p className="muted-note">
        Showing up to the 200 most recent events. All activity remains stored in your local database.
      </p>
    </>
  );
}
