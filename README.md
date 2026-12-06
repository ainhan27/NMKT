# Nhập môn Kế toán – Web ôn thi trắc nghiệm

Ứng dụng web ôn thi trắc nghiệm môn Nhập môn Kế toán (React + Vite + Tailwind CSS), dùng mượt trên cả máy tính và điện thoại.

## Dữ liệu

- `src/data/*.json`: mỗi đề một file (Đề 06, 103, 105, 223, 233, 345, 132 và Đề thi thử 1–5), **629 câu**.
- Mỗi câu gồm: nội dung, các phương án, đáp án, lời giải; `needsReview: true` nghĩa là đề gốc bị mờ/cắt hoặc có thể hiểu theo nhiều cách; `incomplete: true` nghĩa là đề gốc bị thiếu phương án (không tính điểm).
- Đáp án và lời giải của Đề thi thử 5 lấy từ file đề kèm đáp án; các đề còn lại do Claude soạn vì file đề gốc không kèm đáp án. Hãy đối chiếu với giáo trình, đặc biệt các câu có nhãn **Cần kiểm tra**.

## Tính năng

- Chế độ **Ôn tập** (biết ngay đúng/sai + lời giải) và **Thi thật** (ẩn kết quả, chấm khi nộp bài, tự nộp khi hết giờ).
- Thi thử tổng hợp ngẫu nhiên 60 câu (60 phút), làm lại các câu sai, đảo câu & đáp án, đánh dấu câu cần xem lại.
- Đồng hồ đếm ngược (tạm dừng / reset), Light/Dark Mode, tự lưu tiến độ vào `localStorage`.
- Phím tắt: `A–D` hoặc `1–4` chọn đáp án, `← / →` chuyển câu, `F` đánh dấu.

## Chạy trên máy

```bash
npm install
npm run dev
```

Mỗi lần push lên nhánh `main`, GitHub Actions tự build và deploy lên GitHub Pages.

