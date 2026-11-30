import { useState } from "react";
import { Radar, Compass, ShieldCheck, ArrowRight, LockKeyhole } from "lucide-react";
import { request } from "../lib/api";
import { Button } from "../components/ui";
import { RadarArt } from "../components/RadarArt";

export function Login({ onLogin }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request("login", { password });
      onLogin();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-page">
      <div className="login-art">
        <div className="brand light">
          <span className="brand-icon">
            <Radar />
          </span>
          OpportunityRadar
        </div>
        <div className="login-copy">
          <span className="eyebrow">A LITTLE DIRECTION. A LOT OF POSSIBILITY.</span>
          <h1>
            Make room for
            <br />
            your next chapter.
          </h1>
          <p>
            Find the opportunities that fit you.
            <br />
            We’ll help with everything that comes next.
          </p>
          <div className="login-pills">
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
          <div className="small-orbit">
            <Radar size={28} />
          </div>
          <div className="eyebrow">YOUR PERSONAL WORKSPACE</div>
          <h2>Welcome back.</h2>
          <p>Good things are on your radar. Let’s take a look.</p>
          <label htmlFor="password">Workspace password</label>
          <div className="password-field">
            <LockKeyhole size={18} />
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your local password"
              required
            />
          </div>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <Button className="primary full" busy={busy}>
            Enter workspace <ArrowRight size={17} />
          </Button>
          <div className="login-note">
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
