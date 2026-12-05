import { EXAMS } from '../data/index.js'
import { RANDOM_MINUTES, RANDOM_SIZE } from '../state.js'
import Icon from './Icon.jsx'
import Timer from './Timer.jsx'

function progressLabel(sessions, id, total) {
  const s = sessions[id]
  if (!s) return ''
  const done = Object.keys(s.answers).length
  if (s.submitted) return ' · đã nộp'
  return done ? ` · ${done}/${total}` : ''
}

export default function Header({ state, session, dispatch }) {
  const wrongCount = Object.keys(state.wrongBank).length
  const past = EXAMS.filter((e) => e.id.startsWith('de-'))
  const mock = EXAMS.filter((e) => !e.id.startsWith('de-'))
  const playable = (e) => e.questions.filter((q) => !q.incomplete).length

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:gap-3 sm:px-4">
        <div className="flex shrink-0 items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-on-accent">
            <Icon name="check" className="h-5 w-5" strokeWidth={3} />
          </span>
          <span className="hidden text-[15px] font-semibold tracking-tight md:block">Nhập môn Kế toán</span>
        </div>

        <label className="relative min-w-0 flex-1 sm:max-w-sm">
          <span className="sr-only">Chọn bộ đề</span>
          <select
            value={state.currentId}
            onChange={(e) => dispatch({ type: 'select', id: e.target.value })}
            className="h-10 w-full cursor-pointer appearance-none truncate rounded-lg border border-line bg-page pr-8 pl-3 text-sm font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <optgroup label="Đề thi các năm">
              {past.map((e) => (
                <option key={e.id} value={`exam:${e.id}`}>
                  {e.title} ({e.subtitle}){progressLabel(state.sessions, `exam:${e.id}`, playable(e))}
                </option>
              ))}
            </optgroup>
            <optgroup label="Đề thi thử">
              {mock.map((e) => (
                <option key={e.id} value={`exam:${e.id}`}>
                  {e.title}{progressLabel(state.sessions, `exam:${e.id}`, playable(e))}
                </option>
              ))}
            </optgroup>
            <optgroup label="Luyện tập thông minh">
              <option value="random">🎲 Thi thử tổng hợp ngẫu nhiên {RANDOM_SIZE} câu · {RANDOM_MINUTES} phút</option>
              <option value="wrong">↻ Chỉ làm lại các câu sai ({wrongCount})</option>
            </optgroup>
          </select>
          <Icon name="right" className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 rotate-90 text-muted" />
        </label>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Timer session={session} dispatch={dispatch} />
          <button
            type="button"
            onClick={() => dispatch({ type: 'theme' })}
            className="grid h-10 w-10 place-items-center rounded-lg border border-line text-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            aria-label={state.theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={state.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          >
            <Icon name={state.theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </div>
    </header>
  )
}
