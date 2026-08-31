export function ActionMessage({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  return <p role="status" className={error ? "rounded-md bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300" : "rounded-md bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300"}>{error ?? success}</p>;
}
