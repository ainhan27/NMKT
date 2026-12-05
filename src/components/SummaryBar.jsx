function Stat({ label, value, tone }) {
  const tones = {
    accent: 'text-accent',
    ok: 'text-ok',
    bad: 'text-bad',
    ink: 'text-ink',
  }
  return (
    <div className="rounded-xl border border-line bg-card px-2.5 py-2 sm:px-4 sm:py-3">
      <div className="truncate text-[11px] font-medium text-muted sm:text-xs">{label}</div>
      <div className={`mt-0.5 text-lg leading-tight font-bold tabular-nums sm:text-2xl ${tones[tone]}`}>{value}</div>
    </div>
  )
}

export default function SummaryBar({ stats }) {
  const { total, answered, correct, wrong, score, revealed } = stats
  const pct = total ? (answered / total) * 100 : 0
  const hidden = '—'
  return (
    <section aria-label="Thống kê nhanh" className="space-y-2">
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        <Stat label="Đã làm" value={`${answered}/${total}`} tone="accent" />
        <Stat label="Số câu đúng" value={revealed ? correct : hidden} tone="ok" />
        <Stat label="Số câu sai" value={revealed ? wrong : hidden} tone="bad" />
        <Stat label="Điểm (thang 10)" value={revealed ? score.toLocaleString('vi-VN') : hidden} tone="ink" />
      </div>
      <div className="flex items-center gap-3">
        <div
          className="h-2 flex-1 overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={answered}
          aria-label="Tiến độ làm bài"
        >
          <div className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out" style={{ width: `${pct}%` }} />
        </div>
        <span className="w-10 text-right text-xs font-semibold text-muted tabular-nums">{Math.round(pct)}%</span>
      </div>
      {!revealed && (
        <p className="text-xs text-muted">Chế độ Thi thật: kết quả được ẩn cho đến khi bấm “Nộp bài”.</p>
      )}
    </section>
  )
}
