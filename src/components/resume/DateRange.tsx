import { dateOrderError } from "@/lib/resume";
import { TextField } from "@/components/ui/TextField";

interface Props {
  idPrefix: string;
  start: string;
  end: string;
  current: boolean;
  currentLabel: string;
  onChange: (patch: { startDate?: string; endDate?: string; current?: boolean }) => void;
}

export function DateRange({ idPrefix, start, end, current, currentLabel, onChange }: Props) {
  const error = dateOrderError(start, end, current);
  return (
    <div className="space-y-2">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Start date" id={`${idPrefix}-start`} type="month" value={start} onChange={(e) => onChange({ startDate: e.target.value })} />
        <TextField
          label="End date"
          id={`${idPrefix}-end`}
          type="month"
          value={current ? "" : end}
          disabled={current}
          onChange={(e) => onChange({ endDate: e.target.value })}
          error={error}
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={current}
          onChange={(e) => onChange({ current: e.target.checked, endDate: e.target.checked ? "" : end })}
          className="h-4 w-4 rounded border-slate-300"
        />
        {currentLabel}
      </label>
    </div>
  );
}
