import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages phục vụ trang tại https://<user>.github.io/web-on-thi/
// nên mọi đường dẫn tài nguyên phải có tiền tố /web-on-thi/.
export default defineConfig({
  base: '/web-on-thi/',
  plugins: [react(), tailwindcss()],
  // Toàn bộ ngân hàng câu hỏi được đóng gói sẵn để dùng được cả khi mạng chập chờn.
  build: { chunkSizeWarningLimit: 900 },
})
