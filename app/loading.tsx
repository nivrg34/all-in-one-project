export default function Loading() {
  return (
    <div
      aria-label="Loading page"
      className="mx-auto max-w-7xl animate-pulse px-5 py-10 sm:px-8"
      role="status"
    >
      <div className="mb-8 h-44 rounded-card bg-panel-soft" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            className="h-48 rounded-card border border-line bg-panel-soft"
            key={index}
          />
        ))}
      </div>
    </div>
  );
}
