"use client";

import { useId, useState } from "react";

export type AccordionItem = {
  id: string;
  question: string;
  answer: string;
};

type AccordionProps = {
  items: AccordionItem[];
  className?: string;
  defaultOpenId?: string | null;
  tone?: "default" | "compact";
};

/**
 * Accessible accordion: one shared open item, animated with a
 * grid-template-rows transition so no height measurement is needed.
 */
export default function Accordion({ items, className, defaultOpenId = null, tone = "default" }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);
  const baseId = useId();

  return (
    <div className={className}>
      <ul className="flex flex-col gap-3">
        {items.map((item) => {
          const open = openId === item.id;
          const buttonId = `${baseId}-${item.id}-button`;
          const panelId = `${baseId}-${item.id}-panel`;
          return (
            <li
              key={item.id}
              className={`panel overflow-hidden transition-colors duration-300 ${
                open ? "border-gooba-500/35" : "hover:border-gooba-500/25"
              }`}
            >
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenId(open ? null : item.id)}
                  className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-200 hover:bg-white/[0.03] sm:px-6 sm:py-5"
                >
                  <span
                    className={`font-display font-medium text-mist-50 transition-colors duration-200 ${
                      tone === "compact" ? "text-sm sm:text-[0.95rem]" : "text-[0.975rem] sm:text-base"
                    }`}
                  >
                    {item.question}
                  </span>
                  <span
                    aria-hidden
                    className={`grid size-7 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-mist-300 transition-all duration-300 ${
                      open ? "rotate-45 border-gooba-400/50 bg-gooba-600/25 text-white" : "group-hover:border-gooba-400/40"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="size-4" stroke="currentColor" strokeWidth={2} fill="none" strokeLinecap="round">
                      <path d="M12 6v12M6 12h12" />
                    </svg>
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="acc-body"
                data-open={open}
              >
                <div className="acc-inner">
                  <p
                    className={`border-t border-white/[0.06] px-5 leading-relaxed text-mist-300 sm:px-6 ${
                      tone === "compact" ? "py-3.5 text-sm" : "py-4 text-sm sm:text-[0.9375rem]"
                    }`}
                  >
                    {item.answer}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}