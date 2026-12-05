import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import SummaryBar from './components/SummaryBar.jsx'
import Toolbar from './components/Toolbar.jsx'
import QuestionGrid, { Legend } from './components/QuestionGrid.jsx'
import QuestionCard from './components/QuestionCard.jsx'
import Modal from './components/Modal.jsx'
import Icon from './components/Icon.jsx'
import { EXAMS, EXAM_BY_ID } from './data/index.js'
import { QUESTION_BY_ID, RANDOM_SIZE, TOTAL_QUESTIONS, initState, loadSaved, persist, reducer, sessionStats } from './state.js'

function NavButtons({ session, onGo, className = '' }) {
  const last = session.order.length - 1
  const btn =
    'inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl text-[15px] font-bold transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:opacity-40 lg:h-11 lg:flex-none lg:px-5'
  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => onGo(session.current - 1)}
        disabled={session.current === 0}
        className={`${btn} border border-line bg-card text-ink hover:border-accent`}
      >
        <Icon name="left" /> Câu trước
      </button>
      <span className="hidden min-w-16 text-center text-sm font-semibold text-muted tabular-nums sm:block lg:hidden">
        {session.current + 1}/{session.order.length}
      </span>
      <button
        type="button"
        onClick={() => onGo(session.current + 1)}
        disabled={session.current >= last}
        className={`${btn} bg-accent text-on-accent hover:opacity-90`}
      >
        Câu tiếp <Icon name="right" />
      </button>
    </div>
  )
}

function ResultView({ stats, session, onReview, onRetryWrong, onReset }) {
  const pass = stats.score >= 5
  const used = session.timer.duration - session.timer.remaining
  return (
    <div className="space-y-4">
      {session.timedOut && (
        <p className="rounded-lg bg-warn-soft px-3 py-2 text-sm font-medium text-warn">Hết giờ – bài đã được nộp tự động.</p>
      )}
      <div className="text-center">
        <div className={`text-5xl font-black tabular-nums ${pass ? 'text-ok' : 'text-bad'}`}>{stats.score.toLocaleString('vi-VN')}</div>
        <div className="mt-1 text-sm text-muted">điểm (thang 10)</div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-ok-soft p-2.5">
          <div className="text-xl font-bold text-ok">{stats.correct}</div>
          <div className="text-xs text-muted">Đúng</div>
        </div>
        <div className="rounded-xl bg-bad-soft p-2.5">
          <div className="text-xl font-bold text-bad">{stats.wrong}</div>
          <div className="text-xs text-muted">Sai</div>
        </div>
        <div className="rounded-xl bg-page p-2.5">
          <div className="text-xl font-bold">{stats.unanswered}</div>
          <div className="text-xs text-muted">Bỏ trống</div>
        </div>
      </div>
      <p className="text-center text-sm text-muted">
        Thời gian làm bài: {Math.floor(used / 60)} phút {used % 60} giây
      </p>
      <div className="grid gap-2">
        <button type="button" onClick={onReview} className="h-11 rounded-xl bg-accent font-bold text-on-accent hover:opacity-90">
          Xem lại bài &amp; lời giải
        </button>
        {stats.wrong > 0 && (
          <button type="button" onClick={onRetryWrong} className="h-11 rounded-xl border border-line font-semibold hover:border-accent">
            Luyện lại các câu sai
          </button>
        )}
        <button type="button" onClick={onReset} className="h-11 rounded-xl border border-line font-semibold text-muted hover:text-ink">
          Làm lại từ đầu
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, null, () => initState(loadSaved()))
  const [gridOpen, setGridOpen] = useState(false)
  const [resultOpen, setResultOpen] = useState(false)
  const session = state.sessions[state.currentId]
  const stats = useMemo(() => sessionStats(session, state.mode), [session, state.mode])
  const qid = session.order[session.current]
  const q = qid ? QUESTION_BY_ID[qid] : null
  const mainRef = useRef(null)

  // Lưu toàn bộ trạng thái vào localStorage sau mỗi thay đổi.
  useEffect(() => persist(state), [state])

  // Giao diện sáng/tối.
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('theme-fade')
    root.classList.toggle('dark', state.theme === 'dark')
    const t = setTimeout(() => root.classList.remove('theme-fade'), 250)
    return () => clearTimeout(t)
  }, [state.theme])

  // Đồng hồ đếm ngược.
  const running = session.timer.running && !session.submitted
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => dispatch({ type: 'tick' }), 1000)
    return () => clearInterval(t)
  }, [running, state.currentId])

  // Tự mở bảng kết quả khi hết giờ ở chế độ Thi thật.
  const prevSubmitted = useRef(session.submitted)
  useEffect(() => {
    if (!prevSubmitted.current && session.submitted && session.timedOut) setResultOpen(true)
    prevSubmitted.current = session.submitted
  }, [session.submitted, session.timedOut])

  const go = useCallback(
    (index) => {
      dispatch({ type: 'goto', index })
      setGridOpen(false)
      // Đưa khung câu hỏi về đầu màn hình khi chuyển câu (hữu ích trên điện thoại).
      requestAnimationFrame(() => {
        const el = mainRef.current
        if (el && el.getBoundingClientRect().top < 64) el.scrollIntoView({ block: 'start', behavior: 'smooth' })
      })
    },
    [dispatch],
  )

  const answer = useCallback((key) => q && dispatch({ type: 'answer', qid: q.id, key }), [q])

  const submit = useCallback(() => {
    const left = stats.unanswered
    const msg = left > 0 ? `Bạn còn ${left} câu chưa làm. Vẫn nộp bài?` : 'Nộp bài và xem kết quả?'
    if (window.confirm(msg)) {
      dispatch({ type: 'submit' })
      setResultOpen(true)
    }
  }, [stats.unanswered])

  const reset = useCallback(() => {
    const msg =
      session.kind === 'random'
        ? `Tạo đề ngẫu nhiên ${RANDOM_SIZE} câu mới? Bài đang làm sẽ bị xóa.`
        : session.kind === 'wrong'
          ? 'Bắt đầu lượt mới với các câu vẫn còn sai?'
          : 'Làm lại đề này từ đầu? Toàn bộ đáp án đã chọn sẽ bị xóa.'
    if (window.confirm(msg)) {
      dispatch({ type: 'reset' })
      setResultOpen(false)
    }
  }, [session.kind])

  // Phím tắt trên máy tính.
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || gridOpen || resultOpen) return
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return
      const k = e.key.toLowerCase()
      const pos = 'abcd'.indexOf(k) >= 0 ? 'abcd'.indexOf(k) : '1234'.indexOf(k)
      if (pos >= 0 && k.length === 1 && q && !q.incomplete) {
        const key = session.optionOrder[q.id]?.[pos]
        if (key) {
          e.preventDefault()
          answer(key)
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        go(session.current + 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        go(session.current - 1)
      } else if (k === 'f' && q) {
        dispatch({ type: 'flag', qid: q.id })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [q, session, go, answer, gridOpen, resultOpen])

  const revealedGrid = state.mode === 'practice' || session.submitted
  const showSource = session.kind !== 'exam'
  const wrongEmpty = session.kind === 'wrong' && session.order.length === 0
  const wrongLeft = Object.keys(state.wrongBank).length
  const flaggedCount = Object.keys(session.flags).length
  const missingNotes = session.kind === 'exam' ? EXAM_BY_ID[state.currentId.slice(5)]?.missingNotes || [] : []

  return (
    <div className="min-h-dvh pb-28 lg:pb-10">
      <Header state={state} session={session} dispatch={dispatch} />

      <div className="mx-auto max-w-6xl space-y-3 px-3 pt-3 sm:space-y-4 sm:px-4 sm:pt-4">
        <SummaryBar stats={stats} />
        <Toolbar state={state} session={session} stats={stats} dispatch={dispatch} onSubmit={submit} onReset={reset} />

        {session.submitted && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm">
            <span className="font-semibold text-accent">
              Đã nộp bài · {stats.correct}/{stats.total} câu đúng · {stats.score.toLocaleString('vi-VN')} điểm
            </span>
            <button type="button" onClick={() => setResultOpen(true)} className="font-bold text-accent underline underline-offset-2">
              Xem kết quả
            </button>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-4">
          {/* Cột trái (máy tính): bản đồ câu hỏi */}
          <aside className="hidden lg:col-span-1 lg:block">
            <div className="sticky top-[4.5rem] space-y-3 rounded-2xl border border-line bg-card p-4">
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-bold">Danh sách câu</h2>
                <span className="text-xs text-muted">{flaggedCount ? `${flaggedCount} đánh dấu` : `${session.order.length} câu`}</span>
              </div>
              <div className="max-h-[calc(100dvh-16rem)] overflow-y-auto pr-1 pb-1">
                <QuestionGrid session={session} revealed={revealedGrid} onPick={go} />
              </div>
              <Legend examMode={state.mode === 'exam' && !session.submitted} />
            </div>
          </aside>

          {/* Cột phải: câu hỏi */}
          <main ref={mainRef} className="scroll-mt-20 space-y-4 lg:col-span-3">
            {wrongEmpty ? (
              <div className="rounded-2xl border border-line bg-card p-8 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ok-soft text-ok">
                  <Icon name="check" className="h-7 w-7" strokeWidth={3} />
                </div>
                <h2 className="mt-4 text-lg font-bold">{wrongLeft ? 'Sẵn sàng luyện lại' : 'Không còn câu sai nào!'}</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                  {wrongLeft
                    ? `Bạn có ${wrongLeft} câu đang sai. Bấm "Lượt mới" để luyện lại các câu này.`
                    : 'Các câu bạn làm sai ở mọi đề sẽ tự động được gom vào đây. Hãy làm một đề bất kỳ rồi quay lại nhé.'}
                </p>
              </div>
            ) : (
              q && (
                <QuestionCard
                  key={q.id}
                  q={q}
                  index={session.current}
                  total={session.order.length}
                  session={session}
                  mode={state.mode}
                  onAnswer={answer}
                  onFlag={() => dispatch({ type: 'flag', qid: q.id })}
                  showSource={showSource}
                />
              )
            )}

            {!wrongEmpty && <NavButtons session={session} onGo={go} className="hidden items-center justify-between gap-3 lg:flex" />}

            {missingNotes.length > 0 && (
              <details className="rounded-2xl border border-line bg-card px-4 py-3 text-sm text-muted">
                <summary className="cursor-pointer font-semibold text-ink">Ghi chú về đề gốc ({missingNotes.length})</summary>
                <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed">
                  {missingNotes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </details>
            )}

            <footer className="pt-2 text-center text-xs leading-relaxed text-muted">
              {TOTAL_QUESTIONS} câu từ {EXAMS.length} đề · Tiến độ được lưu tự động trên thiết bị này
            </footer>
          </main>
        </div>
      </div>

      {/* Điện thoại: thanh điều hướng cố định ở đáy + nút danh sách câu nổi */}
      {!wrongEmpty && (
        <>
          <button
            type="button"
            onClick={() => setGridOpen(true)}
            className="fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-30 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-3 text-sm font-bold text-on-accent shadow-lg shadow-black/20 lg:hidden"
            aria-label="Mở danh sách câu"
          >
            <Icon name="list" className="h-5 w-5" />
            Danh sách câu
          </button>
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
            <NavButtons session={session} onGo={go} className="mx-auto flex max-w-xl items-center gap-2.5" />
          </div>
        </>
      )}

      <Modal open={gridOpen} onClose={() => setGridOpen(false)} title={`Danh sách câu · ${session.title}`} sheet>
        <div className="space-y-4">
          <QuestionGrid session={session} revealed={revealedGrid} onPick={go} cols="grid-cols-6 sm:grid-cols-8" />
          <Legend examMode={state.mode === 'exam' && !session.submitted} />
          {state.mode === 'exam' && !session.submitted && (
            <button
              type="button"
              onClick={() => {
                setGridOpen(false)
                submit()
              }}
              className="h-11 w-full rounded-xl bg-accent font-bold text-on-accent"
            >
              Nộp bài
            </button>
          )}
        </div>
      </Modal>

      <Modal open={resultOpen && session.submitted} onClose={() => setResultOpen(false)} title={`Kết quả · ${session.title}`}>
        <ResultView
          stats={stats}
          session={session}
          onReview={() => {
            setResultOpen(false)
            go(0)
          }}
          onRetryWrong={() => {
            setResultOpen(false)
            dispatch({ type: 'select', id: 'wrong' })
            dispatch({ type: 'reset' })
          }}
          onReset={() => {
            dispatch({ type: 'reset' })
            setResultOpen(false)
          }}
        />
      </Modal>
    </div>
  )
}
