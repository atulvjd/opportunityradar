import { useState } from "react";
import { Radar, ShieldCheck, Search, Plus, X } from "lucide-react";
import { pretty } from "../lib/format";
import { Empty, Button, Heading } from "../components/ui";
import { OpportunityCard } from "../components/OpportunityCard";

export function Opportunities(props) {
  const { state, opportunities, setSelected, query, setQuery, setImporting, discover, busy } = props;
  const [filter, setFilter] = useState("all"),
    [type, setType] = useState("all"),
    [sort, setSort] = useState("match"),
    [sourceFilter, setSourceFilter] = useState("all");
  let shown = opportunities.filter(
    (o) =>
      (filter === "all" || o.evaluation?.verdict === filter) &&
      (type === "all" || o.type === type) &&
      (sourceFilter === "all" || o.source === sourceFilter) &&
      `${o.title} ${o.organiser} ${o.skills.join(" ")}`.toLowerCase().includes(query.toLowerCase()),
  );
  if (sort === "deadline")
    shown = [...shown].sort(
      (a, b) =>
        (a.deadline || a.deadline_date ? new Date(a.deadline || a.deadline_date).getTime() : Infinity) -
        (b.deadline || b.deadline_date ? new Date(b.deadline || b.deadline_date).getTime() : Infinity),
    );
  return (
    <>
      <Heading
        eyebrow="FIND YOUR NEXT THING"
        title="A world of possibilities."
        text="Discover the opportunities that meet your ambition."
      >
        <Button icon={Plus} onClick={() => setImporting(true)}>
          Add opportunity
        </Button>
        <Button className="primary" icon={Radar} busy={busy === "discover"} onClick={discover}>
          Discover now
        </Button>
      </Heading>
      <div className="filter-panel">
        <div className="search-input">
          <Search size={18} />
          <input
            id="opportunity-search"
            aria-label="Search opportunities"
            placeholder="Search by opportunity, skill, or organiser…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button aria-label="Clear search" onClick={() => setQuery("")}>
              <X size={16} />
            </button>
          )}
        </div>
        <select aria-label="Opportunity type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All types</option>
          {[...new Set(opportunities.map((o) => o.type))].map((t) => (
            <option value={t} key={t}>
              {pretty(t)}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by source"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
        >
          <option value="all">All sources</option>
          {state.sources
            .filter((source) => source.enabled)
            .map((source) => (
              <option key={source.id} value={source.id}>
                {source.name || source.id}
              </option>
            ))}
        </select>
        <select aria-label="Sort opportunities" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="match">Best match first</option>
          <option value="deadline">Closing soonest</option>
        </select>
      </div>
      <div className="tabs">
        {[
          ["all", "All opportunities"],
          ["eligible", "Eligible for you"],
          ["needs_information", "Needs information"],
          ["ineligible", "Not eligible"],
        ].map(([id, label]) => (
          <button key={id} className={filter === id ? "selected" : ""} onClick={() => setFilter(id)}>
            {label}
            <span>{opportunities.filter((o) => id === "all" || o.evaluation?.verdict === id).length}</span>
          </button>
        ))}
      </div>
      <div className="results-line">
        <span>
          {shown.length} {shown.length === 1 ? "opportunity" : "opportunities"} to explore
        </span>
        <span>
          <ShieldCheck size={13} /> Eligibility first. Possibility second.
        </span>
      </div>
      {shown.length ? (
        <div className="opportunity-grid">
          {shown.map((o) => (
            <OpportunityCard key={o.id} opportunity={o} setSelected={setSelected} />
          ))}
        </div>
      ) : (
        <Empty
          title="Nothing here just yet."
          text={
            query
              ? "Try a different search or broaden your filters."
              : "Run discovery or add a verified opportunity to get started."
          }
        >
          <Button
            onClick={() => {
              setQuery("");
              setFilter("all");
              setType("all");
              setSourceFilter("all");
            }}
          >
            Clear filters
          </Button>
        </Empty>
      )}
    </>
  );
}
