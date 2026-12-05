import { QUESTION_BY_ID } from '../state.js'

function cellClass({ q, answer, flagged, revealed, active }) {
  let cls = 'border-line bg-card text-ink hover:border-accent'
  if (q.incomplete) cls = 'border-dashed border-line bg-page text-muted'
  else if (flagged) cls = 'border-warn bg-warn-soft text-warn'
  else if (answer && revealed) cls = answer === q.answer ? 'border-ok bg-ok-soft text-ok' : 'border-bad bg-bad-soft text-bad'
  else if (answer) cls = 'border-accent bg-accent-soft text-accent'
  return `${cls} ${active ? 'ring-2 ring-accent ring-offset-2 ring-offset-card' : ''}`
}

export function Legend({ examMode }) {
  const item = (cls, text) => (
    <li className="flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded border ${cls}`} />
      {text}
    </li>
  )
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-muted">
      {examMode ? item('border-accent bg-accent-soft', 'Đã chọn') : null}
      {item('border-ok bg-ok-soft', 'Đúng')}
      {item('border-bad bg-bad-soft', 'Sai')}
      {item('border-warn bg-warn-soft', 'Đánh dấu')}
      {item('border-dashed border-line bg-page', 'Thiếu dữ liệu')}
    </ul>
  )
}

export default function QuestionGrid({ session, revealed, onPick, cols = 'grid-cols-5' }) {
  return (
    <ol className={`grid ${cols} gap-1.5`}>
      {session.order.map((id, i) => {
        const q = QUESTION_BY_ID[id]
        const answer = session.answers[id]
        const flagged = !!session.flags[id]
        const active = i === session.current
        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => onPick(i)}
              aria-current={active ? 'true' : undefined}
              aria-label={`Câu ${i + 1}${flagged ? ', đã đánh dấu' : ''}${answer ? ', đã trả lời' : ''}${q.incomplete ? ', thiếu dữ liệu' : ''}`}
              className={`flex h-9 w-full items-center justify-center rounded-lg border text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${cellClass({ q, answer, flagged, revealed, active })}`}
            >
              {i + 1}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
