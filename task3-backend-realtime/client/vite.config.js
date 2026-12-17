import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
const target = 'http://localhost:4000'
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, proxy: { '/api': target, '/uploads': target, '/socket.io': { target, ws: true } } },
})