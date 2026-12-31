/** A labelled, required input, with an optional hint below it. */
export function Field({
  label,
  hint,
  ...input
}: React.ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className="flex flex-col gap-1 text-caption">
      {label}
      <input
        {...input}
        required
        className="min-h-control w-full border border-control px-3 text-body"
      />
      {hint && <span className="text-muted">{hint}</span>}
    </label>
  );
}
