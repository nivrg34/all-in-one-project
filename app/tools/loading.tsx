export default function ToolLoading() {
  return (
    <div
      aria-label="Loading tool"
      className="mx-auto max-w-6xl animate-pulse px-5 py-8 sm:px-8"
      role="status"
    >
      <div className="mb-6 h-5 w-40 rounded-pill bg-panel-soft" />
      <div className="mb-8 space-y-3">
        <div className="h-10 w-64 max-w-full rounded-control bg-panel-soft" />
        <div className="h-5 w-[32rem] max-w-full rounded-control bg-panel-soft" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-96 rounded-card border border-line bg-panel-soft" />
        <div className="h-96 rounded-card border border-line bg-panel-soft" />
      </div>
    </div>
  );
}
