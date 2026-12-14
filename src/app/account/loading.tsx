export default function AccountLoading() {
  return (
    <div className="space-y-6">
      <div className="h-24 animate-pulse rounded-xl bg-neutral-soft" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="h-28 animate-pulse rounded-xl bg-neutral-soft" />
        ))}
      </div>
      <div className="h-56 animate-pulse rounded-xl bg-neutral-soft" />
    </div>
  );
}
