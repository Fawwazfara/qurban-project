export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-canvas flex">
      <div className="hidden lg:block w-[256px] shrink-0 border-r border-hairline bg-card" />
      <div className="flex-1 p-6 md:p-8 space-y-6">
        <div className="h-8 w-56 rounded-control bg-raised" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-28 rounded-card border border-hairline bg-card" />
          <div className="h-28 rounded-card border border-hairline bg-card" />
          <div className="h-28 rounded-card border border-hairline bg-card" />
        </div>
        <div className="h-72 rounded-card border border-hairline bg-card" />
      </div>
    </div>
  );
}

