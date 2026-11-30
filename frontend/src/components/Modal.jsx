import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { lockScroll } from "../lib/motion";
import { useClosing } from "./Presence";

export function Modal({ title, children, close, wide = false }) {
  const ref = useRef();
  const closing = useClosing();
  const closingRef = useRef(closing);
  closingRef.current = closing;
  useEffect(() => {
    const node = ref.current;
    const previous = document.activeElement;
    node?.focus();
    const unlock = lockScroll();
    function keyboard(e) {
      // A dialog playing its exit animation no longer responds to the keyboard.
      if (closingRef.current) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const els = node?.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]');
        const visible = [...(els || [])].filter((x) => !x.disabled);
        if (!visible.length) return;
        if (e.shiftKey && document.activeElement === visible[0]) {
          e.preventDefault();
          visible.at(-1).focus();
        } else if (!e.shiftKey && document.activeElement === visible.at(-1)) {
          e.preventDefault();
          visible[0].focus();
        }
      }
    }
    document.addEventListener("keydown", keyboard);
    return () => {
      unlock();
      document.removeEventListener("keydown", keyboard);
      // Restore focus only if it would otherwise be lost, so a dialog that closes
      // after another one opened never steals focus from it.
      const active = document.activeElement;
      if (!active || active === document.body || node?.contains(active)) {
        if (previous?.isConnected) previous.focus();
      }
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={"modal " + (wide ? "wide" : "")}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-button" aria-label="Close dialog" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
