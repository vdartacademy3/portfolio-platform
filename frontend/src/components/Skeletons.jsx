// Reusable skeleton pulse block
function Bone({ className }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200 dark:bg-white/5 ${className}`} />;
}

// Used while /api/portfolio/:username/ loads
export function PublicProfileSkeleton() {
  return (
    <div className="min-h-screen">
      {/* Hero skeleton */}
      <div className="relative min-h-screen bg-gradient-to-br from-[#0d1117] via-[#0d1f1a] to-[#0d1117] flex items-center">
        <div className="section-container py-32 pt-36 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col gap-5">
              <Bone className="h-6 w-40 bg-white/5" />
              <Bone className="h-16 w-3/4 bg-white/5" />
              <Bone className="h-8 w-1/2 bg-white/5" />
              <Bone className="h-20 w-full bg-white/5" />
              <div className="flex gap-3">
                <Bone className="h-12 w-36 bg-white/5" />
                <Bone className="h-12 w-36 bg-white/5" />
              </div>
            </div>
            <div className="hidden lg:flex justify-center">
              <div className="w-72 rounded-3xl bg-white/5 p-8 flex flex-col items-center gap-5">
                <Bone className="w-28 h-28 rounded-full bg-white/10" />
                <Bone className="h-5 w-32 bg-white/10" />
                <Bone className="h-4 w-24 bg-white/10" />
                <div className="grid grid-cols-3 gap-3 w-full">
                  {[...Array(3)].map((_, i) => <Bone key={i} className="h-14 bg-white/10" />)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats strip skeleton */}
      <div className="bg-white dark:bg-[#161b22] border-y border-slate-200 dark:border-[#21262d]">
        <div className="section-container py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <Bone className="h-10 w-16" />
                <Bone className="h-4 w-24" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content skeleton */}
      <div className="section-container py-20 flex flex-col gap-16">
        {[...Array(3)].map((_, i) => (
          <div key={i}>
            <Bone className="h-4 w-24 mb-2" />
            <Bone className="h-9 w-48 mb-8" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(3)].map((_, j) => <Bone key={j} className="h-32" />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Used while dashboard loadWorkspace() runs
export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0d1117] pt-16">
      <div className="section-container py-8">
        <div className="flex gap-6">
          {/* Sidebar skeleton */}
          <aside className="hidden lg:flex flex-col gap-2 w-56 shrink-0">
            <Bone className="h-20 mb-2" />
            <Bone className="h-12 mb-2" />
            {[...Array(3)].map((_, i) => <Bone key={i} className="h-10" />)}
          </aside>

          {/* Main skeleton */}
          <div className="flex-1 flex flex-col gap-6">
            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[...Array(5)].map((_, i) => <Bone key={i} className="h-24" />)}
            </div>
            {/* Activity card */}
            <Bone className="h-48" />
          </div>
        </div>
      </div>
    </div>
  );
}
