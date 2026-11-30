import { useState } from "react";
import { Compass, Layers3, ArrowUpRight } from "lucide-react";
import { icons } from "../lib/constants";
import { formatDate } from "../lib/format";
import { Status, Empty, Button, Heading } from "../components/ui";
import { stagger } from "../lib/motion";

export function Applications({ state, find, setReview, setSelected, navigate }) {
  const [filter, setFilter] = useState("all");
  const applications = state.applications.filter(
    (a) =>
      filter === "all" ||
      (filter === "active" ? !["submitted", "closed"].includes(a.status) : a.status === filter),
  );
  const columns = [
    ["active", "In progress"],
    ["submitted", "Submitted"],
    ["closed", "Closed"],
  ];
  return (
    <>
      <Heading
        eyebrow="FROM POSSIBILITY TO PROGRESS"
        title="Your application journey."
        text="A little organisation goes a long way. Keep every next step in view."
      />
      <div className="mini-stats">
        {columns.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            className={filter === id ? "selected" : ""}
            aria-pressed={filter === id}
          >
            <span>{label}</span>
            <strong>
              {
                state.applications.filter((a) =>
                  id === "active" ? !["submitted", "closed"].includes(a.status) : a.status === id,
                ).length
              }
            </strong>
            <ArrowUpRight size={18} className="card-arrow" />
          </button>
        ))}
      </div>
      <div className="panel table-panel">
        <div className="section-heading">
          <h2>Application tracker</h2>
          <select aria-label="Filter applications" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All applications</option>
            {columns.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {applications.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Opportunity</th>
                  <th>Status</th>
                  <th>Checklist</th>
                  <th>Deadline</th>
                  <th>
                    <span className="visually-hidden">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody key={filter}>
                {applications.map((a, i) => {
                  const m = stagger(i);
                  const o = find(a.opportunity_id);
                  const Icon = icons[o?.type] || Compass;
                  const complete = a.checklist.filter((x) => x.done).length;
                  return (
                    <tr key={a.id} className={m.className} style={m.style}>
                      <td>
                        <button className="table-op" onClick={() => setSelected(a.opportunity_id)}>
                          <span className={"type-icon small " + o?.type}>
                            <Icon size={18} />
                          </span>
                          <span>
                            <strong>{o?.title.replace(/^DEMO - /, "") || "Opportunity"}</strong>
                            <small>{o?.type}</small>
                          </span>
                        </button>
                      </td>
                      <td>
                        <Status value={a.status} />
                      </td>
                      <td>
                        <div className="check-progress">
                          <div>
                            <i
                              style={{
                                width: `${a.checklist.length ? (complete / a.checklist.length) * 100 : 0}%`,
                              }}
                            />
                          </div>
                          <span>
                            {complete}/{a.checklist.length}
                          </span>
                        </div>
                      </td>
                      <td>{formatDate(o?.deadline, true)}</td>
                      <td>
                        <Button onClick={() => setReview(a.approval_id)}>
                          Open <ArrowUpRight size={14} className="nudge" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            icon={Layers3}
            title="Your next application starts here."
            text="Prepare an eligible opportunity to create a checklist and draft."
          >
            <Button onClick={() => navigate("opportunities")}>Explore opportunities</Button>
          </Empty>
        )}
      </div>
    </>
  );
}
