import { EXAMS, EXAM_BY_ID } from './data/index.js'

export const STORAGE_KEY = 'web-on-thi:v1'
export const RANDOM_SIZE = 60
export const RANDOM_MINUTES = 60

/** Tra cứu nhanh mọi câu hỏi theo id, kèm tên đề gốc. */
export const QUESTION_BY_ID = {}
for (const exam of EXAMS) {
  for (const q of exam.questions) {
    QUESTION_BY_ID[q.id] = { ...q, examId: exam.id, examTitle: exam.title }
  }
}
const PLAYABLE_IDS = Object.values(QUESTION_BY_ID)
  .filter((q) => !q.incomplete)
  .map((q) => q.id)

export const TOTAL_QUESTIONS = Object.keys(QUESTION_BY_ID).length

function shuffled(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Thời gian làm bài: 1,2 phút/câu, làm tròn lên bội số của 5 phút. */
export function durationFor(count) {
  return Math.max(5, Math.ceil((count * 1.2) / 5) * 5) * 60
}

function sessionMeta(id, wrongBank) {
  if (id.startsWith('exam:')) {
    const exam = EXAM_BY_ID[id.slice(5)]
    if (!exam) return null
    return { kind: 'exam', title: exam.title, baseIds: exam.questions.map((q) => q.id) }
  }
  if (id === 'random') {
    return {
      kind: 'random',
      title: `Thi thử ngẫu nhiên ${RANDOM_SIZE} câu`,
      baseIds: shuffled(PLAYABLE_IDS).slice(0, RANDOM_SIZE),
    }
  }
  if (id === 'wrong') {
    return {
      kind: 'wrong',
      title: 'Làm lại các câu sai',
      baseIds: Object.keys(wrongBank).filter((q) => QUESTION_BY_ID[q] && !QUESTION_BY_ID[q].incomplete),
    }
  }
  return null
}

/** Sắp thứ tự câu và đáp án; đáp án luôn lưu theo khóa gốc (A–D) nên đảo/không đảo không làm mất bài làm. */
function arrange(baseIds, shuffle) {
  const order = shuffle ? shuffled(baseIds) : [...baseIds]
  const optionOrder = {}
  for (const id of baseIds) {
    const keys = QUESTION_BY_ID[id].options.map((o) => o.key)
    optionOrder[id] = shuffle ? shuffled(keys) : keys
  }
  return { order, optionOrder }
}

function playableCount(ids) {
  return ids.filter((id) => !QUESTION_BY_ID[id].incomplete).length
}

export function createSession(id, shuffle, wrongBank) {
  const meta = sessionMeta(id, wrongBank)
  if (!meta) return null
  const duration = meta.kind === 'random' ? RANDOM_MINUTES * 60 : durationFor(Math.max(1, playableCount(meta.baseIds)))
  return {
    id,
    ...meta,
    ...arrange(meta.baseIds, shuffle),
    shuffled: shuffle,
    answers: {},
    flags: {},
    submitted: false,
    current: 0,
    timer: { duration, remaining: duration, running: false },
  }
}

export function sessionStats(session, mode) {
  const ids = session.order.filter((id) => !QUESTION_BY_ID[id].incomplete)
  let answered = 0
  let correct = 0
  for (const id of ids) {
    const a = session.answers[id]
    if (!a) continue
    answered++
    if (a === QUESTION_BY_ID[id].answer) correct++
  }
  const total = ids.length
  return {
    total,
    answered,
    correct,
    wrong: answered - correct,
    unanswered: total - answered,
    score: total ? Math.round((correct * 1000) / total) / 100 : 0,
    revealed: mode === 'practice' || session.submitted,
  }
}

/** Cập nhật "ngân hàng câu sai" theo kết quả mới nhất của từng câu. */
function applyResults(bank, entries) {
  const next = { ...bank }
  for (const [id, key] of entries) {
    if (key === QUESTION_BY_ID[id].answer) delete next[id]
    else next[id] = true
  }
  return next
}

function submitSession(state, session) {
  const entries = Object.entries(session.answers).filter(([id]) => QUESTION_BY_ID[id])
  return {
    session: { ...session, submitted: true, timer: { ...session.timer, running: false } },
    wrongBank: applyResults(state.wrongBank, entries),
  }
}

function sanitizeSession(s) {
  if (!s || !Array.isArray(s.order) || !s.timer) return null
  const order = s.order.filter((id) => QUESTION_BY_ID[id])
  const baseIds = (s.baseIds || s.order).filter((id) => QUESTION_BY_ID[id])
  const optionOrder = {}
  for (const id of baseIds) {
    const keys = QUESTION_BY_ID[id].options.map((o) => o.key)
    const saved = s.optionOrder?.[id]
    optionOrder[id] = saved && saved.length === keys.length && keys.every((k) => saved.includes(k)) ? saved : keys
  }
  return {
    ...s,
    order,
    baseIds,
    optionOrder,
    answers: s.answers || {},
    flags: s.flags || {},
    current: Math.min(Math.max(0, s.current || 0), Math.max(0, order.length - 1)),
  }
}

export function initState(saved) {
  const prefersDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
  const state = {
    theme: prefersDark ? 'dark' : 'light',
    mode: 'practice',
    shuffle: false,
    currentId: `exam:${EXAMS[0].id}`,
    sessions: {},
    wrongBank: {},
    ...(saved && typeof saved === 'object' ? saved : {}),
  }
  const sessions = {}
  for (const [id, s] of Object.entries(state.sessions || {})) {
    const clean = sanitizeSession(s)
    // Đề ngẫu nhiên cũ (40 câu) được thay bằng đề mới đúng kích thước hiện tại.
    if (id === 'random' && clean && clean.order.length !== RANDOM_SIZE) continue
    if (clean && (clean.order.length || id === 'wrong')) sessions[id] = clean
  }
  state.sessions = sessions
  state.wrongBank = Object.fromEntries(Object.keys(state.wrongBank || {}).filter((id) => QUESTION_BY_ID[id]).map((id) => [id, true]))
  if (!state.sessions[state.currentId]) {
    const s = createSession(state.currentId, state.shuffle, state.wrongBank) || createSession(`exam:${EXAMS[0].id}`, state.shuffle, state.wrongBank)
    state.currentId = s.id
    state.sessions[s.id] = s
  }
  return state
}

export function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
  } catch {
    return null
  }
}

export function persist(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* bộ nhớ đầy hoặc chế độ riêng tư: bỏ qua */
  }
}

function withSession(state, session, extra = {}) {
  return { ...state, ...extra, sessions: { ...state.sessions, [session.id]: session } }
}

export function reducer(state, action) {
  const cur = state.sessions[state.currentId]
  switch (action.type) {
    case 'select': {
      let s = state.sessions[action.id]
      const stale = action.id === 'wrong' && s && s.order.length === 0 && Object.keys(state.wrongBank).length > 0
      if (!s || stale) s = createSession(action.id, state.shuffle, state.wrongBank)
      if (!s) return state
      return withSession(state, s, { currentId: s.id })
    }
    case 'answer': {
      const q = QUESTION_BY_ID[action.qid]
      if (!cur || !q || q.incomplete || cur.submitted) return state
      if (state.mode === 'practice' && cur.answers[action.qid]) return state
      const s = { ...cur, answers: { ...cur.answers, [action.qid]: action.key } }
      const wrongBank = state.mode === 'practice' ? applyResults(state.wrongBank, [[action.qid, action.key]]) : state.wrongBank
      return withSession(state, s, { wrongBank })
    }
    case 'flag': {
      const flags = { ...cur.flags }
      if (flags[action.qid]) delete flags[action.qid]
      else flags[action.qid] = true
      return withSession(state, { ...cur, flags })
    }
    case 'goto': {
      const current = Math.min(Math.max(0, action.index), Math.max(0, cur.order.length - 1))
      return current === cur.current ? state : withSession(state, { ...cur, current })
    }
    case 'mode':
      return { ...state, mode: action.mode }
    case 'shuffle': {
      const shuffle = !state.shuffle
      const currentQ = cur.order[cur.current]
      const arranged = arrange(cur.baseIds, shuffle)
      const s = { ...cur, ...arranged, shuffled: shuffle, current: Math.max(0, arranged.order.indexOf(currentQ)) }
      return withSession(state, s, { shuffle })
    }
    case 'submit': {
      if (!cur || cur.submitted) return state
      const { session, wrongBank } = submitSession(state, cur)
      return withSession(state, session, { wrongBank })
    }
    case 'reset': {
      const s = createSession(cur.id, state.shuffle, state.wrongBank)
      return s ? withSession(state, s) : state
    }
    case 'tick': {
      if (!cur || !cur.timer.running || cur.submitted) return state
      const remaining = Math.max(0, cur.timer.remaining - 1)
      const timer = { ...cur.timer, remaining, running: remaining > 0 }
      let s = { ...cur, timer }
      if (remaining === 0 && state.mode === 'exam') {
        const out = submitSession(state, s)
        return withSession(state, { ...out.session, timedOut: true }, { wrongBank: out.wrongBank })
      }
      return withSession(state, s)
    }
    case 'timerToggle': {
      if (cur.submitted || cur.timer.remaining === 0) return state
      return withSession(state, { ...cur, timer: { ...cur.timer, running: !cur.timer.running } })
    }
    case 'timerReset':
      return withSession(state, { ...cur, timer: { ...cur.timer, remaining: cur.timer.duration, running: false } })
    case 'theme':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' }
    default:
      return state
  }
}
