// Dữ liệu đề: trích từ nmkt.docx và đề thi thử số 5 (HTML) – mỗi đề là một file JSON riêng.
import de_06 from './de-06.json'
import de_103 from './de-103.json'
import de_105 from './de-105.json'
import de_223 from './de-223.json'
import de_233 from './de-233.json'
import de_345 from './de-345.json'
import de_132 from './de-132.json'
import thi_thu_1 from './thi-thu-1.json'
import thi_thu_2 from './thi-thu-2.json'
import thi_thu_3 from './thi-thu-3.json'
import thi_thu_4 from './thi-thu-4.json'
import thi_thu_5 from './thi-thu-5.json'

export const EXAMS = [de_06, de_103, de_105, de_223, de_233, de_345, de_132, thi_thu_1, thi_thu_2, thi_thu_3, thi_thu_4, thi_thu_5]

export const EXAM_BY_ID = Object.fromEntries(EXAMS.map((e) => [e.id, e]))
