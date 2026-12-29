"use client";

import { Button } from "@/components/ui/Button";

interface Props<T extends { id: string }> {
  items: T[];
  onChange: (items: T[]) => void;
  createItem: () => T;
  renderItem: (item: T, update: (patch: Partial<T>) => void) => React.ReactNode;
  itemLabel: (item: T, index: number) => string;
  addLabel: string;
  emptyText: string;
  max: number;
}

/** Add / edit / delete / reorder (up & down) for any list of entries that have an `id`. */
export function RepeatableList<T extends { id: string }>({
  items, onChange, createItem, renderItem, itemLabel, addLabel, emptyText, max,
}: Props<T>) {
  const updateAt = (index: number, patch: Partial<T>) =>
    onChange(items.map((it, i) => (i === index ? { ...it, ...patch } : it)));

  function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function remove(index: number) {
    if (window.confirm("Delete this entry? This can't be undone.")) {
      onChange(items.filter((_, i) => i !== index));
    }
  }

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">{emptyText}</p>
      )}

      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium text-slate-700">{itemLabel(item, index)}</p>
            <div className="flex shrink-0 gap-1">
              <Button type="button" variant="secondary" className="px-2 py-1" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up">
                ↑
              </Button>
              <Button type="button" variant="secondary" className="px-2 py-1" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move down">
                ↓
              </Button>
              <Button type="button" variant="danger" className="px-2 py-1" onClick={() => remove(index)}>
                Delete
              </Button>
            </div>
          </div>
          <div className="space-y-4">{renderItem(item, (patch) => updateAt(index, patch))}</div>
        </div>
      ))}

      <Button type="button" variant="secondary" onClick={() => onChange([...items, createItem()])} disabled={items.length >= max}>
        + {addLabel}
      </Button>
      {items.length >= max && <p className="text-xs text-slate-500">Maximum of {max} entries reached.</p>}
    </div>
  );
}
