/** Grey shapes where the cards will be, so an empty message never shows before we know. */
export function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid animate-pulse gap-4">
      <div className="h-40 rounded-3xl bg-surface" />
      <div className="h-40 rounded-3xl bg-surface" />
    </div>
  );
}
