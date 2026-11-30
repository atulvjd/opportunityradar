import { useRef } from "react";
import { useIndicator, indicatorStyle } from "../lib/motion";

/** Filter tabs with a single underline that slides to the selected tab. items: [[id, label, count]] */
export function Tabs({ items, value, onChange }) {
  const ref = useRef();
  const box = useIndicator(ref, "button.selected", [value, items.map((i) => i[2]).join()]);
  const style = box ? { width: box.w, transform: `translateX(${box.x}px)` } : indicatorStyle(null);
  return (
    <div className="tabs" ref={ref}>
      <span className="tab-indicator" aria-hidden="true" style={style} />
      {items.map(([id, label, count]) => (
        <button
          key={String(id)}
          className={value === id ? "selected" : ""}
          aria-pressed={value === id}
          onClick={() => onChange(id)}
        >
          {label}
          <span>{count}</span>
        </button>
      ))}
    </div>
  );
}
