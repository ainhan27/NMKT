import Icon from './Icon.jsx'

function fmt(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function Timer({ session, dispatch }) {
  const { remaining, running, duration } = session.timer
  const low = remaining <= 300 && remaining > 0
  const done = remaining === 0
  const locked = session.submitted

  return (
    <div className="flex items-center rounded-lg border border-line bg-page">
      <div
        className={`flex items-center gap-1.5 px-2 font-mono text-sm font-semibold tabular-nums sm:px-2.5 ${
          done || low ? 'text-bad' : running ? 'text-ink' : 'text-muted'
        }`}
        title={`Thời gian làm bài: ${Math.round(duration / 60)} phút`}
        aria-live="off"
      >
        <Icon name="clock" className="hidden h-4 w-4 sm:block" />
        <span aria-label="Thời gian còn lại">{fmt(remaining)}</span>
      </div>
      <button
        type="button"
        disabled={locked || done}
        onClick={() => dispatch({ type: 'timerToggle' })}
        className={`grid h-10 w-9 place-items-center border-l border-line disabled:opacity-40 ${
          running ? 'text-ink' : 'text-accent'
        } focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none`}
        aria-label={running ? 'Tạm dừng đồng hồ' : 'Bắt đầu đồng hồ'}
        title={running ? 'Tạm dừng' : 'Bắt đầu'}
      >
        <Icon name={running ? 'pause' : 'play'} className="h-4 w-4" strokeWidth={running ? 2.5 : 1.5} />
      </button>
      <button
        type="button"
        disabled={locked}
        onClick={() => dispatch({ type: 'timerReset' })}
        className="grid h-10 w-9 place-items-center rounded-r-lg border-l border-line text-muted hover:text-ink disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        aria-label="Đặt lại đồng hồ"
        title="Reset giờ"
      >
        <Icon name="reset" className="h-4 w-4" />
      </button>
    </div>
  )
}
