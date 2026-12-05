import Icon from './Icon.jsx'

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F']

function optionState({ key, chosen, correct, revealed }) {
  if (!revealed) return chosen === key ? 'chosen' : 'idle'
  if (key === correct) return chosen ? 'correct' : 'idle'
  if (key === chosen) return 'wrong'
  return 'idle'
}

const STYLES = {
  idle: 'border-line bg-card hover:border-accent hover:bg-accent-soft/50',
  chosen: 'border-accent bg-accent-soft ring-1 ring-accent',
  correct: 'border-ok bg-ok-soft ring-1 ring-ok',
  wrong: 'border-bad bg-bad-soft ring-1 ring-bad',
  dim: 'border-line bg-card opacity-60',
}
const BADGE = {
  idle: 'border-line text-muted',
  chosen: 'border-accent bg-accent text-on-accent',
  correct: 'border-ok bg-ok text-card',
  wrong: 'border-bad bg-bad text-card',
  dim: 'border-line text-muted',
}

export default function QuestionCard({ q, index, total, session, mode, onAnswer, onFlag, showSource }) {
  const chosen = session.answers[q.id]
  const revealed = (mode === 'practice' && !!chosen) || session.submitted
  const locked = session.submitted || (mode === 'practice' && !!chosen) || q.incomplete
  const flagged = !!session.flags[q.id]
  const order = session.optionOrder[q.id] || q.options.map((o) => o.key)
  const byKey = Object.fromEntries(q.options.map((o) => [o.key, o]))
  const correctPos = order.indexOf(q.answer)
  const isRight = chosen && chosen === q.answer

  return (
    <article className="rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-6" aria-labelledby={`q-${q.id}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-on-accent tabular-nums">
            Câu {index + 1}/{total}
          </span>
          {(showSource || session.shuffled) && (
            <span className="rounded-md border border-line px-2 py-0.5 text-xs text-muted">
              {showSource ? `${q.examTitle} · câu ${q.num}` : `Câu gốc ${q.num}`}
            </span>
          )}
          {q.needsReview && (
            <span className="inline-flex items-center gap-1 rounded-md bg-warn-soft px-2 py-0.5 text-xs font-medium text-warn" title="Đề gốc bị mờ/cắt hoặc có thể hiểu theo nhiều cách">
              <Icon name="alert" className="h-3.5 w-3.5" /> Cần kiểm tra
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onFlag}
          aria-pressed={flagged}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
            flagged ? 'border-warn bg-warn-soft text-warn' : 'border-line text-muted hover:text-ink'
          }`}
          title="Đánh dấu câu này để xem lại (phím F)"
        >
          <Icon name="flag" className="h-4 w-4" />
          <span className="hidden sm:inline">{flagged ? 'Đã đánh dấu' : 'Đánh dấu câu này'}</span>
          <span className="sm:hidden">{flagged ? 'Đã đánh dấu' : 'Đánh dấu'}</span>
        </button>
      </div>

      <h2 id={`q-${q.id}`} className="text-[16px] leading-relaxed font-semibold whitespace-pre-line sm:text-[17px]">
        {q.question}
      </h2>

      {q.incomplete ? (
        <div className="mt-5 flex gap-3 rounded-xl border border-dashed border-line bg-page p-4 text-sm text-muted">
          <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold text-ink">Câu này thiếu dữ liệu trong file đề gốc nên không tính điểm.</p>
            {q.explanation && <p className="mt-1 leading-relaxed">{q.explanation}</p>}
          </div>
        </div>
      ) : (
        <ul className="mt-5 space-y-2.5" role="list">
          {order.map((key, i) => {
            const opt = byKey[key]
            const st = optionState({ key, chosen, correct: q.answer, revealed })
            const dim = revealed && st === 'idle'
            return (
              <li key={key}>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => onAnswer(key)}
                  className={`group flex w-full items-start gap-3 rounded-xl border p-3 text-left text-[15px] leading-relaxed transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-default sm:p-3.5 ${
                    STYLES[dim ? 'dim' : st]
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-sm font-bold ${BADGE[dim ? 'dim' : st]}`}
                  >
                    {st === 'correct' ? <Icon name="check" className="h-4 w-4" strokeWidth={3} /> : st === 'wrong' ? <Icon name="x" className="h-4 w-4" strokeWidth={3} /> : LABELS[i]}
                  </span>
                  <span className="min-w-0 flex-1 pt-0.5 break-words">{opt.text}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {revealed && !q.incomplete && (
        <div
          className={`animate-fade mt-5 rounded-xl border p-4 ${
            !chosen ? 'border-line bg-page' : isRight ? 'border-ok/40 bg-ok-soft' : 'border-bad/40 bg-bad-soft'
          }`}
          role="status"
        >
          <p className={`text-sm font-bold ${!chosen ? 'text-muted' : isRight ? 'text-ok' : 'text-bad'}`}>
            {!chosen ? 'Chưa trả lời' : isRight ? 'Chính xác!' : 'Chưa đúng'} · Đáp án đúng: {LABELS[correctPos]}
          </p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{q.explanation}</p>
          {q.needsReview && (
            <p className="mt-2 text-xs leading-relaxed text-warn">
              Lưu ý: đáp án của câu này do người soạn suy luận vì đề gốc bị mờ/cắt hoặc có thể hiểu theo nhiều cách. Hãy đối chiếu với giáo trình.
            </p>
          )}
        </div>
      )}

      {!revealed && !q.incomplete && mode === 'practice' && (
        <p className="mt-4 hidden text-xs text-muted lg:block">Mẹo: bấm phím A–D hoặc 1–4 để chọn, ← → để chuyển câu, F để đánh dấu.</p>
      )}
    </article>
  )
}
