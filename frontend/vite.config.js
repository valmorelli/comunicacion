import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    open: true,
    proxy: {
      "/digitalizar": "http://localhost:5000",
      "/health": "http://localhost:5000",   // ajustá el puerto si es distinto
    }
  }
})