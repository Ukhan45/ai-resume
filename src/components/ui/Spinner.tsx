export function Spinner({ fullPage = false }: { fullPage?: boolean }) {
  const ring = (
    <div
      role="status"
      aria-label="Loading"
      className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600"
    />
  );
  return fullPage ? <div className="flex min-h-screen items-center justify-center">{ring}</div> : ring;
}
