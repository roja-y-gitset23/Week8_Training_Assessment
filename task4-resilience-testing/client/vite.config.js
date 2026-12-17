import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
export default defineConfig(({ isPreview }) => ({
  plugins: [react(), isPreview && basicSsl()], // HTTPS for preview only
  server: { port: 5173, strictPort: true, proxy: { '/api': 'http://localhost:4000' } },
  preview: { port: 4173, strictPort: true },
  test: { environment: 'jsdom', environmentOptions: { jsdom: { url: 'http://localhost:3000' } } },
}))