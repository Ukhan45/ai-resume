type Props = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export function TextArea({ label, error, hint, id, className = "", maxLength, value, ...rest }: Props) {
  const inputId = id ?? rest.name;
  const length = typeof value === "string" ? value.length : 0;
  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <textarea
        id={inputId}
        value={value}
        maxLength={maxLength}
        aria-invalid={!!error}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
          error ? "border-red-500" : "border-slate-300"
        } ${className}`}
        {...rest}
      />
      <div className="mt-1 flex justify-between gap-2 text-xs">
        <span className={error ? "text-red-600" : "text-slate-500"}>{error ?? hint ?? ""}</span>
        {maxLength && <span className="text-slate-400">{length}/{maxLength}</span>}
      </div>
    </div>
  );
}
