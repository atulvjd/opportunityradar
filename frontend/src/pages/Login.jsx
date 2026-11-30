import { useRef, useState } from "react";
import { Radar, Compass, ShieldCheck, ArrowRight, LockKeyhole } from "lucide-react";
import { request } from "../lib/api";
import { prefersReducedMotion } from "../lib/motion";
import { Button } from "../components/ui";
import { RadarArt } from "../components/RadarArt";

const order = (i) => ({ className: "enter", style: { "--i": i } });

export function Login({ onLogin }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const field = useRef();
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request("login", { password });
      onLogin();
    } catch (e) {
      setError(e.message);
      if (!prefersReducedMotion())
        field.current?.animate(
          [
            { transform: "none" },
            { transform: "translateX(-6px)" },
            { transform: "translateX(6px)" },
            { transform: "translateX(-4px)" },
            { transform: "translateX(3px)" },
            { transform: "none" },
          ],
          { duration: 360, easing: "ease-out" },
        );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-page">
      <div className="login-art">
        <div className="brand light enter" style={{ "--i": 0 }}>
          <span className="brand-icon">
            <Radar />
          </span>
          OpportunityRadar
        </div>
        <div className="login-copy">
          <span {...order(1)} className="eyebrow enter">
            A LITTLE DIRECTION. A LOT OF POSSIBILITY.
          </span>
          <h1 {...order(2)}>
            Make room for
            <br />
            your next chapter.
          </h1>
          <p {...order(3)}>
            Find the opportunities that fit you.
            <br />
            We’ll help with everything that comes next.
          </p>
          <div {...order(4)} className="login-pills enter">
            <span>
              <Compass size={16} /> Discover your fit
            </span>
            <span>
              <ShieldCheck size={16} /> Stay in control
            </span>
          </div>
        </div>
        <RadarArt />
        <span className="login-foot">Built for curiosity. Designed for what’s next.</span>
      </div>
      <div className="login-form-wrap">
        <form className="login-form" onSubmit={submit}>
          <div className="login-mobile-brand enter" style={{ "--i": 0 }}>
            <span className="mini-radar" aria-hidden="true">
              <span className="mini-sweep" />
              <Radar size={18} />
            </span>
            OpportunityRadar
          </div>
          <div {...order(1)} className="small-orbit enter">
            <Radar size={28} />
          </div>
          <div {...order(2)} className="eyebrow enter">
            YOUR PERSONAL WORKSPACE
          </div>
          <h2 {...order(3)}>Welcome back.</h2>
          <p {...order(4)}>Good things are on your radar. Let’s take a look.</p>
          <label {...order(5)} htmlFor="password">
            Workspace password
          </label>
          <div {...order(6)} className={"password-field enter" + (error ? " has-error" : "")} ref={field}>
            <LockKeyhole size={18} />
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your local password"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
              required
            />
          </div>
          {error && (
            <div className="form-error" role="alert" id="login-error">
              {error}
            </div>
          )}
          <Button className="primary full enter" style={{ "--i": 7 }} busy={busy}>
            Enter workspace <ArrowRight size={17} className="nudge" />
          </Button>
          <div {...order(8)} className="login-note enter">
            <ShieldCheck size={18} />
            <span>
              Your profile and drafts stay in your local workspace. Use the password generated during setup.
            </span>
          </div>
        </form>
      </div>
    </main>
  );
}
