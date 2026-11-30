import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { lockScroll } from "../lib/motion";
import { useClosing } from "./Presence";

// Open dialogs, oldest first, with the element each should return focus to.
const open = [];

/** Where focus goes when a dialog closes: its opener, or the page heading if that has gone. */
function restoreFocus(target) {
  if (target?.isConnected && target !== document.body) return target.focus();
  const heading = document.querySelector(".page-heading h1");
  if (!heading) return;
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  heading.focus();
}

export function Modal({ title, children, close, wide = false }) {
  const ref = useRef();
  const closing = useClosing();
  const closingRef = useRef(closing);
  closingRef.current = closing;
  useEffect(() => {
    const node = ref.current;
    // A dialog opened from another dialog (e.g. detail -> review) returns focus to whatever
    // opened the first one, since the button that opened it disappears with that dialog.
    let previous = document.activeElement;
    const parent = open.at(-1);
    if (parent && (!previous || previous === document.body || parent.node.contains(previous)))
      previous = parent.previous;
    const entry = { node, previous };
    open.push(entry);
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
      open.splice(open.indexOf(entry), 1);
      // Restore focus only if it would otherwise be lost, so a dialog that closes
      // after another one opened never steals focus from it.
      const active = document.activeElement;
      if (!active || active === document.body || node?.contains(active)) restoreFocus(previous);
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
