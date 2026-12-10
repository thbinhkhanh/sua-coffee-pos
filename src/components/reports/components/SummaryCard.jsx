export default function SummaryCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
            <Icon size={19} />
          </div>
        )}
      </div>
      <p className="mt-2 text-xl font-bold tabular-nums text-slate-800">{value}</p>
    </div>
  );
}
