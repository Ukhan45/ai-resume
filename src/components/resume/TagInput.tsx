"use client";

import { useState } from "react";

interface Props {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  hint?: string;
  max?: number;
  maxLength?: number;
}

/** Type a value and press Enter or comma to add it as a chip. */
export function TagInput({ label, values, onChange, placeholder, hint, max = 50, maxLength = 40 }: Props) {
  const [text, setText] = useState("");

  function add(raw: string) {
    const next = [...values];
    for (const part of raw.split(",").map((s) => s.trim()).filter(Boolean)) {
      if (part.length > maxLength || next.length >= max) continue;
      if (!next.some((v) => v.toLowerCase() === part.toLowerCase())) next.push(part);
    }
    if (next.length !== values.length) onChange(next);
    setText("");
  }

  const inputId = `tag-${label.replace(/\s+/g, "-").toLowerCase()}`;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="flex flex-wrap gap-2 rounded-lg border border-slate-300 bg-white p-2 focus-within:ring-2 focus-within:ring-indigo-500">
        {values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-700">
            {v}
            <button
              type="button"
              aria-label={`Remove ${v}`}
              onClick={() => onChange(values.filter((x) => x !== v))}
              className="text-indigo-400 hover:text-indigo-700"
            >
              ×
            </button>
          </span>
        ))}
        <input
          id={inputId}
          value={text}
          maxLength={maxLength + 1}
          placeholder={values.length ? "" : placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(text);
            } else if (e.key === "Backspace" && !text && values.length) {
              onChange(values.slice(0, -1));
            }
          }}
          onBlur={() => text.trim() && add(text)}
          className="min-w-[8rem] flex-1 bg-transparent px-1 py-1 text-sm outline-none"
        />
      </div>
      <p className="mt-1 text-xs text-slate-500">{hint ?? "Press Enter or comma to add."} ({values.length}/{max})</p>
    </div>
  );
}
