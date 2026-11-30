import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Radar,
  ShieldCheck,
  Bell,
  Radio,
  ArrowRight,
  ChevronRight,
  Search,
  X,
  Sparkles,
  RefreshCw,
  LogOut,
  Menu,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Settings2,
} from "lucide-react";
import { nav } from "./lib/constants";
import { pretty } from "./lib/format";
import { request, command } from "./lib/api";
import { Empty, Button } from "./components/ui";
import { Login } from "./pages/Login";
import { Overview } from "./pages/Overview";
import { Opportunities } from "./pages/Opportunities";
import { OpportunityDetail } from "./modals/OpportunityDetail";
import { Applications } from "./pages/Applications";
import { Approvals } from "./pages/Approvals";
import { ReviewModal } from "./modals/ReviewModal";
import { Notifications } from "./pages/Inbox";
import { ProfilePage } from "./pages/Profile";
import { SourcesPage } from "./pages/Sources";
import { ActivityPage } from "./pages/Activity";
import { ImportModal } from "./modals/ImportModal";
import { AppSkeleton } from "./components/Skeleton";
import { Presence } from "./components/Presence";
import { useIndicator, indicatorStyle } from "./lib/motion";

export function App() {
  const [auth, setAuth] = useState(null),
    [state, setState] = useState(null),
    [system, setSystem] = useState({}),
    [page, setPage] = useState(location.hash.slice(1) || "overview");
  const [query, setQuery] = useState(""),
    [busy, setBusy] = useState(""),
    [toast, setToast] = useState(null),
    [error, setError] = useState(""),
    [mobile, setMobile] = useState(false),
    [selected, setSelected] = useState(null),
    [review, setReview] = useState(null),
    [importing, setImporting] = useState(false),
    [verification, setVerification] = useState(null);
  const timer = useRef();
  const navRef = useRef();
  function notice(message, failure = false) {
    setToast({ message, failure, id: Date.now() });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 6000);
  }
  function navigate(value) {
    setPage(value);
    location.hash = value;
    setMobile(false);
    setQuery("");
  }
  async function refresh() {
    try {
      const data = await command("snapshot");
      setState(data);
      setError("");
    } catch (e) {
      if (e.status === 401) setAuth(false);
      else setError(e.message);
      throw e;
    }
  }
  async function load() {
    try {
      await request("session");
      setAuth(true);
      await refresh();
      setSystem(await request("system"));
    } catch (e) {
      if (e.status === 401) setAuth(false);
      else setError(e.message);
    }
  }
  useEffect(() => {
    load();
    return () => clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    function change() {
      setPage(location.hash.slice(1) || "overview");
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (!auth) return;
    const id = setInterval(() => {
      if (!document.hidden && !busy && !review && !selected) refresh().catch(() => {});
    }, 30000);
    return () => clearInterval(id);
  }, [auth, busy, review, selected]);
  // inlineError: the caller shows the error itself (e.g. next to a form), so skip the toast.
  async function act(action, data, message, { inlineError = false } = {}) {
    setBusy(action);
    try {
      const value = await command(action, data);
      await refresh();
      if (message) notice(message);
      return value;
    } catch (e) {
      if (!inlineError) notice(e.message, true);
      throw e;
    } finally {
      setBusy("");
    }
  }
  async function discover() {
    setBusy("discover");
    try {
      const result = await request("discover", {});
      await refresh();
      notice(`Radar refreshed. ${result.eligible} eligible opportunities found.`);
    } catch (e) {
      notice(
        e.message === "Error in workflow"
          ? "Discovery needs attention. Check your Sources and Activity log."
          : e.message,
        true,
      );
      await refresh().catch(() => {});
    } finally {
      setBusy("");
    }
  }
  const opportunities = useMemo(
    () =>
      (state?.opportunities || [])
        .map((r) => ({
          ...r,
          ...r.opportunity,
          evaluation: state.evaluations.find((e) => e.opportunity_id === r.id),
          application: state.applications.find((a) => a.opportunity_id === r.id),
          profile_setup_required: state.profile_setup_required,
        }))
        .sort((a, b) => (b.evaluation?.score || 0) - (a.evaluation?.score || 0)),
    [state],
  );
  const find = (id) => opportunities.find((o) => o.id === id);
  const pending = state?.approvals.filter((a) => a.status === "pending") || [],
    unread = state?.notifications.filter((n) => !n.read).length || 0;
  const navBox = useIndicator(navRef, "a.active", [page, !!state, pending.length, unread]);
  const shared = {
    state,
    opportunities,
    navigate,
    discover,
    busy,
    act,
    notice,
    setSelected,
    setReview,
    setVerification,
    find,
  };
  if (auth === null && !error) return <AppSkeleton label="Finding your bearings…" />;
  if (auth === false) return <Login onLogin={load} />;
  if (!state && !error) return <AppSkeleton label="Loading your opportunities…" />;
  if (!state)
    return (
      <div className="boot">
        <AlertCircle size={30} />
        <h2>Let’s reconnect your workspace.</h2>
        <p>{error || "Loading your opportunities…"}</p>
        <Button icon={RefreshCw} onClick={load}>
          Try again
        </Button>
      </div>
    );
  return (
    <div className="app-shell">
      <Presence show={mobile}>
        {mobile && <div className="mobile-scrim" onClick={() => setMobile(false)} />}
      </Presence>
      <aside className={"sidebar " + (mobile ? "open" : "")} aria-label="Workspace">
        <a className="brand" href="#overview" onClick={() => navigate("overview")}>
          <span className="brand-icon">
            <Radar size={24} />
          </span>
          <span>
            Opportunity<span className="brand-radar">Radar</span>
          </span>
        </a>
        <div className="workspace-switch">
          <span className="workspace-avatar">{state.profile.profile.name.slice(0, 1)}</span>
          <div>
            <strong>Personal workspace</strong>
            <small>Your next chapter</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav aria-label="Main navigation" ref={navRef}>
          <span className="nav-indicator" aria-hidden="true" style={indicatorStyle(navBox)} />
          {nav.map(([id, label, Icon], i) => (
            <React.Fragment key={id}>
              {i === 5 && <div className="nav-caption secondary">PREFERENCES</div>}
              <a
                href={"#" + id}
                className={page === id ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(id);
                }}
                aria-current={page === id ? "page" : undefined}
              >
                <Icon size={18} />
                <span>{label}</span>
                {id === "approvals" && pending.length > 0 && <b className="nav-count">{pending.length}</b>}
                {id === "inbox" && unread > 0 && <b className="nav-count muted">{unread}</b>}
              </a>
            </React.Fragment>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="agent-card">
            <div>
              <span className="live-dot" /> Your radar is on
            </div>
            <p>
              Checking for possibilities,
              <br />
              so you don’t have to.
            </p>
            <span>
              {pretty(state.profile.profile.autonomy)} mode <ShieldCheck size={13} />
            </span>
          </div>
          <button className="account" onClick={() => navigate("profile")}>
            <span className="user-avatar">
              {state.profile.profile.name
                .split(" ")
                .map((x) => x[0])
                .slice(0, 2)
                .join("")}
            </span>
            <span>
              <strong>{state.profile.profile.name}</strong>
              <small>Personal account</small>
            </span>
            <Settings2 size={16} />
          </button>
        </div>
      </aside>
      <div className="main-shell">
        {busy === "discover" && (
          <div className="discover-progress" role="progressbar" aria-label="Discovering opportunities">
            <span />
          </div>
        )}
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>{nav.find((n) => n[0] === page)?.[1] || "Overview"}</strong>
          </div>
          <div className="topbar-right">
            <button
              className="top-search"
              onClick={() => {
                navigate("opportunities");
                setTimeout(() => document.querySelector("#opportunity-search")?.focus(), 0);
              }}
            >
              <Search size={16} />
              <span>Find an opportunity</span>
            </button>
            <button
              className="icon-button notification-button"
              aria-label={`Inbox, ${unread} unread notifications`}
              onClick={() => navigate("inbox")}
            >
              <Bell size={19} />
              {unread > 0 && <span />}
            </button>
            <span className="top-divider" />
            <button
              className="icon-button"
              aria-label="Sign out"
              title="Sign out"
              onClick={async () => {
                await request("logout", {});
                setState(null);
                setAuth(false);
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="main-content" id="main-content">
          {state.data_mode === "live" && (
            <div className="live-banner">
              <span>
                <Radio size={15} />
                <strong>Live opportunity sources</strong>
                <span>
                  {state.sources.filter((s) => s.enabled).length} feeds connected · no fictional listings in
                  this workspace
                </span>
              </span>
              <button onClick={() => navigate("sources")}>
                Source status <ArrowRight size={14} />
              </button>
            </div>
          )}
          {state.profile_setup_required && (
            <div className="profile-banner">
              <div>
                <strong>Make the matches yours.</strong>
                <span>
                  Add your real education, skills, goals, and approved facts before preparing applications. We
                  haven’t assumed any personal details.
                </span>
              </div>
              <Button onClick={() => navigate("profile")}>
                Set up my profile <ArrowRight size={14} />
              </Button>
            </div>
          )}
          {state.profile.is_demo && (
            <div className="demo-banner">
              <span>
                <Sparkles size={14} />
                <strong>You’re exploring the demo.</strong> Opportunities and profile details are fictional.
              </span>
              <button onClick={() => navigate("profile")}>
                Make it yours <ArrowRight size={14} />
              </button>
            </div>
          )}
          {error && (
            <div className="error-banner" role="alert">
              <AlertCircle size={18} />
              {error}
              <button onClick={() => refresh().catch(() => {})}>Retry</button>
            </div>
          )}
          <div className="page-enter" key={page}>
            {page === "overview" && <Overview {...shared} pending={pending} />}
            {page === "opportunities" && (
              <Opportunities {...shared} query={query} setQuery={setQuery} setImporting={setImporting} />
            )}
            {page === "applications" && <Applications {...shared} />}
            {page === "approvals" && <Approvals {...shared} pending={pending} />}
            {page === "inbox" && <Notifications {...shared} />}
            {page === "profile" && <ProfilePage {...shared} system={system} />}
            {page === "sources" && <SourcesPage {...shared} system={system} />}
            {page === "activity" && <ActivityPage {...shared} />}
            {!nav.some((n) => n[0] === page) && (
              <Empty title="This page wandered off." text="Head back to your workspace.">
                <Button onClick={() => navigate("overview")}>Back to overview</Button>
              </Empty>
            )}
          </div>
          <footer className="page-footer">
            <span>
              <Radar size={13} /> OpportunityRadar
            </span>
            <span>Possibility, with a little more direction.</span>
            <span>
              <span className="live-dot" /> Local workspace
            </span>
          </footer>
        </main>
      </div>
      <Presence show={!!(selected && find(selected))}>
        {selected && find(selected) && (
          <OpportunityDetail opportunity={find(selected)} {...shared} close={() => setSelected(null)} />
        )}
      </Presence>
      <Presence show={!!review}>
        {review && (
          <ReviewModal
            approval={state.approvals.find((a) => a.id === review)}
            {...shared}
            close={() => setReview(null)}
          />
        )}
      </Presence>
      <Presence show={!!(importing || verification)}>
        {(importing || verification) && (
          <ImportModal
            key={verification?.id || "new"}
            {...shared}
            existing={verification}
            close={() => {
              setImporting(false);
              setVerification(null);
            }}
          />
        )}
      </Presence>
      <Presence show={!!toast}>
        {toast && (
          <div className={"toast " + (toast.failure ? "failure" : "success")} role="status" key={toast.id}>
            {toast.failure ? <AlertCircle size={20} /> : <CheckCircle2 size={20} className="toast-check" />}
            <span>{toast.message}</span>
            <button className="icon-button" aria-label="Dismiss notification" onClick={() => setToast(null)}>
              <X size={16} />
            </button>
          </div>
        )}
      </Presence>
    </div>
  );
}
