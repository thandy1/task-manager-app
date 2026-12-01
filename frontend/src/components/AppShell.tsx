function BrandIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
      <path d="m4 7 1.5 1.5L8 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 7h9M11 12h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="m4 12 1.5 1.5L8 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m4 17 1.5 1.5L8 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 17h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
      <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function EmptyStateIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-7 text-[#a3a3a3]">
      <path d="M3.5 12.5 6.8 6h10.4l3.3 6.5v5a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1v-5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M3.5 12.5h5l1.4 2h4.2l1.4-2h5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function AppShell() {
  return (
    <div className="min-h-screen bg-[#f8f8f8] text-[#1a1a1a]">
      <header className="fixed inset-x-0 top-0 z-10 h-20 border-b border-[#e0e0e0] bg-white">
        <div className="mx-auto flex h-full max-w-[1440px] items-center px-6 sm:px-10 lg:px-20">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-[#22c55e] text-white">
              <BrandIcon />
            </span>
            <h1 className="text-xl font-bold tracking-tight">Task Manager</h1>
          </div>
        </div>
      </header>

      <main className="fixed inset-x-0 bottom-16 top-20 mx-auto flex w-full max-w-[1440px] flex-col px-6 pb-6 pt-10 sm:px-10 lg:px-20">
        <div className="mb-6 flex min-h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">All Tasks</h2>
            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md border border-[#e0e0e0] bg-white px-2 text-sm text-[#737373]">
              0
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              className="inline-flex h-11 items-center gap-2 rounded-md border border-[#ef4444] bg-white px-4 text-sm font-medium text-[#ef4444] transition-colors hover:bg-red-50"
            >
              <TrashIcon />
              Clear All
            </button>
            <button
              type="button"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-[#22c55e] px-4 text-sm font-medium text-white transition-colors hover:bg-green-600"
            >
              <PlusIcon />
              Add
            </button>
          </div>
        </div>

        <section aria-label="Task list" className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex h-full min-h-64 flex-col items-center justify-center gap-5 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl border border-[#e0e0e0] bg-white">
              <EmptyStateIcon />
            </span>
            <p className="text-base text-[#737373]">No tasks yet. Click Add to get started.</p>
          </div>
        </section>
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-10 h-16 bg-[#f8f8f8]">
        <div className="mx-auto flex h-full max-w-[1440px] items-center px-6 text-xs text-[#737373] sm:px-10 lg:px-20">
          <p>0 TODO <span className="mx-1.5">·</span> 0 IN_PROGRESS <span className="mx-1.5">·</span> 0 DONE</p>
        </div>
      </footer>
    </div>
  );
}
