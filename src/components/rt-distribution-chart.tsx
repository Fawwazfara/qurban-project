interface RegionStat {
  regionId: string;
  label: string;
  totalPackages: number;
  deliveredPackages: number;
}

export function RtDistributionChart({ regions }: { regions: RegionStat[] }) {
  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-muted pb-1 border-b border-hairline">
        <span>Persentase realisasi terhadap target per wilayah</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-terracotta" />
            Berjalan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-status-positive" />
            Tuntas 100%
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {regions.map((r) => {
          const pct =
            r.totalPackages > 0
              ? Math.min(100, Math.round((r.deliveredPackages / r.totalPackages) * 100))
              : 0;
          const isComplete = pct >= 100 && r.totalPackages > 0;

          return (
            <div key={r.regionId} className="grid grid-cols-12 items-center gap-3">
              <div className="col-span-4 sm:col-span-3 font-mono text-[12px] font-medium text-ink tabular-nums">
                {r.label}
              </div>
              <div className="col-span-5 sm:col-span-6">
                <div className="h-3 w-full rounded-full bg-raised border border-hairline overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ease-unslop ${
                      isComplete ? "bg-status-positive" : "bg-terracotta"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              <div className="col-span-3 text-right font-mono text-[12px] tabular-nums">
                <span className="font-medium text-ink">
                  {r.deliveredPackages}/{r.totalPackages}
                </span>
                <span className="ml-1.5 text-ink-muted">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
