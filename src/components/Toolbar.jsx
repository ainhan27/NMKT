import Icon from './Icon.jsx'

function Segmented({ value, onChange }) {
  const opts = [
    { v: 'practice', label: 'Ôn tập', hint: 'Biết ngay đúng/sai' },
    { v: 'exam', label: 'Thi thật', hint: 'Chấm khi nộp bài' },
  ]
  return (
    <div className="inline-flex rounded-lg border border-line bg-page p-0.5" role="radiogroup" aria-label="Chế độ làm bài">
      {opts.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          title={o.hint}
          onClick={() => onChange(o.v)}
          className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
            value === o.v ? 'bg-accent text-on-accent shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export default function Toolbar({ state, session, stats, dispatch, onSubmit, onReset }) {
  const examMode = state.mode === 'exam'
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-card p-2.5 sm:gap-3 sm:p-3">
      <Segmented value={state.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />

      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-sm font-medium text-ink select-none">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={state.shuffle}
          onChange={() => dispatch({ type: 'shuffle' })}
        />
        <span className="relative h-5 w-9 rounded-full bg-line transition-colors peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-card after:shadow after:transition-transform peer-checked:after:translate-x-4" />
        <Icon name="shuffle" className="h-4 w-4 text-muted" />
        <span>Đảo câu &amp; đáp án</span>
      </label>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          <Icon name="reset" className="h-4 w-4" />
          {session.kind === 'random' ? 'Đề mới' : session.kind === 'wrong' ? 'Lượt mới' : 'Làm lại'}
        </button>
        {examMode && !session.submitted && (
          <button
            type="button"
            onClick={onSubmit}
            disabled={stats.total === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-sm font-bold text-on-accent shadow-sm hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none disabled:opacity-40"
          >
            <Icon name="send" className="h-4 w-4" />
            Nộp bài
          </button>
        )}
      </div>
    </div>
  )
}
