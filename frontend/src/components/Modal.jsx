import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export function Modal({ title, children, close, wide = false }) {
  const ref = useRef();
  useEffect(() => {
    const previous = document.activeElement;
    ref.current?.focus();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function keyboard(e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const els = ref.current?.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]');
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
      document.body.style.overflow = old;
      document.removeEventListener("keydown", keyboard);
      previous?.focus();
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
