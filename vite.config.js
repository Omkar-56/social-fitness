import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { fs: { deny: ['.env', '.env.*', '**/.git/**', '**/.models/**', '**/*.pdf', '**/*.md'] } }
})
