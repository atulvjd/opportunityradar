import { useEffect, useLayoutEffect, useRef, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && !!window.matchMedia?.(QUERY).matches;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    const media = window.matchMedia?.(QUERY);
    if (!media) return;
    const change = () => setReduced(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  return reduced;
}

/** Style for the first `max` items of a list; later items get no delay and no entrance. */
export function stagger(index, max = 8) {
  return index < max ? { className: "enter", style: { "--i": index } } : { className: "", style: undefined };
}

/**
 * Counts from 0 to `target` once per mount (one page visit). Later changes to
 * `target`, such as background data refreshes, are shown immediately.
 */
export function useCountUp(target, duration = 650) {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));
  const done = useRef(prefersReducedMotion());
  useEffect(() => {
    if (done.current) {
      setValue(target);
      return;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
      else done.current = true;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

/**
 * Measures the element matching `selector` inside `ref` so a single indicator
 * can slide between items. Re-measures on resize and whenever `deps` change.
 */
export function useIndicator(ref, selector, deps) {
  const [box, setBox] = useState(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const measure = () => {
      const el = root.querySelector(selector);
      setBox(
        el && el.offsetWidth
          ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }
          : null,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, deps);
  return box;
}

export function indicatorStyle(box) {
  return box
    ? { width: box.w, height: box.h, transform: `translate(${box.x}px, ${box.y}px)` }
    : { display: "none" };
}

/**
 * FLIP reordering for a keyed list: children with data-flip="<key>" glide from
 * their previous layout position to the new one; new children fade in.
 * Uses offsets (not viewport rects) so page scrolling never triggers motion.
 */
export function useFlip(ref, signature, { limit = 40 } = {}) {
  const previous = useRef(new Map());
  const container = useRef(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = [...root.querySelectorAll(":scope > [data-flip]")];
    const next = new Map(items.map((el) => [el.dataset.flip, { x: el.offsetLeft, y: el.offsetTop }]));
    const before = previous.current;
    previous.current = next;
    // A new container (e.g. a list re-keyed by tab) plays its own entrance; positions from the
    // old container would only fight it.
    const same = container.current === root;
    container.current = root;
    if (!same || !before.size || prefersReducedMotion()) return;
    items.slice(0, limit).forEach((el) => {
      const from = before.get(el.dataset.flip);
      const to = next.get(el.dataset.flip);
      let carry = { x: 0, y: 0 };
      for (const running of el.getAnimations()) {
        if (running.id !== "flip") continue;
        const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        carry = { x: matrix.m41, y: matrix.m42 };
        running.cancel();
      }
      if (!from) {
        el.animate(
          [
            { opacity: 0, transform: "scale(0.97)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 260,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          },
        ).id = "flip";
        return;
      }
      const dx = from.x - to.x + carry.x;
      const dy = from.y - to.y + carry.y;
      if (!dx && !dy) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
        duration: 320,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      }).id = "flip";
    });
  }, [signature]);
}

/** Returns true for `ms` after `flash()` is called; used for post-confirmation success ticks. */
export function useFlash(ms = 1600) {
  const [on, setOn] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  return [
    on,
    () => {
      setOn(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setOn(false), ms);
    },
  ];
}

/** Body scroll lock shared by stacked dialogs, so overlapping exit/enter never leaves it wrong. */
let scrollLocks = 0;
let savedOverflow = "";
export function lockScroll() {
  if (scrollLocks++ === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  return () => {
    if (--scrollLocks === 0) document.body.style.overflow = savedOverflow;
  };
}
