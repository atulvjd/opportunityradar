import { createContext, Fragment, useContext, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../lib/motion";

const ClosingContext = createContext(false);

/** True while the surrounding <Presence> is playing its exit animation. */
export function useClosing() {
  return useContext(ClosingContext);
}

/**
 * Keeps the last rendered children mounted for `exitMs` after `show` turns
 * false, so CSS can play an exit animation via [data-state="closing"].
 * The closing copy is inert: it cannot be focused, clicked or read.
 * Reopening during the exit window mounts fresh children, so no state leaks between openings.
 * exitMs covers the longest exit animation (--dur-2, 220ms) with a small margin.
 */
export function Presence({ show, children, exitMs = 240 }) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(show);
  const last = useRef(children);
  const opening = useRef({ shown: show, count: 0 });
  if (show && !opening.current.shown) opening.current.count++;
  opening.current.shown = show;
  if (show) last.current = children;
  useEffect(() => {
    if (show) {
      setMounted(true);
      return;
    }
    if (reduced) {
      setMounted(false);
      return;
    }
    const timer = setTimeout(() => setMounted(false), exitMs);
    return () => clearTimeout(timer);
  }, [show, reduced, exitMs]);
  if (!show && (!mounted || reduced)) return null;
  return (
    <ClosingContext.Provider value={!show}>
      <div className="presence" data-state={show ? "open" : "closing"} inert={!show}>
        <Fragment key={opening.current.count}>{show ? children : last.current}</Fragment>
      </div>
    </ClosingContext.Provider>
  );
}
