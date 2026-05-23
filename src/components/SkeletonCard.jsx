export default function SkeletonCard() {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-5 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="h-5 w-20 rounded-md bg-zinc-800" />
        <div className="flex gap-1">
          <div className="h-7 w-7 rounded-lg bg-zinc-800" />
          <div className="h-7 w-7 rounded-lg bg-zinc-800" />
        </div>
      </div>
      <div className="h-5 w-3/4 rounded-lg bg-zinc-800 mb-2" />
      <div className="space-y-1.5 mb-4">
        <div className="h-4 w-full rounded bg-zinc-800" />
        <div className="h-4 w-5/6 rounded bg-zinc-800" />
      </div>
      <div className="flex gap-1.5 mb-4">
        <div className="h-5 w-14 rounded-md bg-zinc-800" />
        <div className="h-5 w-16 rounded-md bg-zinc-800" />
        <div className="h-5 w-12 rounded-md bg-zinc-800" />
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-zinc-800" />
          <div className="h-3 w-20 rounded bg-zinc-800" />
        </div>
        <div className="flex gap-3">
          <div className="h-3 w-10 rounded bg-zinc-800" />
          <div className="h-3 w-12 rounded bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SnippetSkeleton() {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-6 sm:p-8 animate-pulse">
      <div className="h-6 w-24 rounded-md bg-zinc-800 mb-3" />
      <div className="h-8 w-3/4 rounded-lg bg-zinc-800 mb-4" />
      <div className="flex gap-4 mb-6">
        <div className="h-4 w-32 rounded bg-zinc-800" />
        <div className="h-4 w-24 rounded bg-zinc-800" />
        <div className="h-4 w-16 rounded bg-zinc-800" />
      </div>
      <div className="h-40 w-full rounded-xl bg-zinc-800 mb-6" />
      <div className="flex gap-2">
        <div className="h-10 w-24 rounded-lg bg-zinc-800" />
        <div className="h-10 w-24 rounded-lg bg-zinc-800" />
      </div>
    </div>
  );
}
