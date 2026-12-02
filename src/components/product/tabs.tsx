"use client";

import { useId, useState, type KeyboardEvent } from "react";

export function Tabs({ tabs }: { tabs: { label: string; text: string }[] }) {
  const id = useId();
  const [active, setActive] = useState(0);

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = (active + delta + tabs.length) % tabs.length;
    setActive(next);
    event.currentTarget.querySelectorAll("button")[next]?.focus();
  }

  return (
    <div>
      <div role="tablist" onKeyDown={keyDown} className="scrollbar-none flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium ${
              i === active ? "border-primary-strong text-primary-strong" : "border-transparent text-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {/* Të gjitha tekstet janë në HTML (për Google); shfaqet vetëm aktivi. */}
      {tabs.map((tab, i) => (
        <div
          key={tab.label}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          hidden={i !== active}
          tabIndex={0}
          className="max-w-3xl whitespace-pre-line py-5 text-sm leading-7"
        >
          {tab.text}
        </div>
      ))}
    </div>
  );
}
