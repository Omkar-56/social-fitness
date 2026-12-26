import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  root:"frontend",envDir:"..",
  define:{'import.meta.env.CALENDAR_REMINDERS':JSON.stringify(process.env.VERCEL==='1')},
  build: { outDir:"../dist",emptyOutDir:true, rolldownOptions: { output: { codeSplitting: {
    groups: [{name:'supabase',test:/node_modules[\\/]@supabase[\\/]/}]
  } } } },
  plugins: [react(), tailwindcss()],
  server: { fs: { deny: ['.env', '.env.*', '**/.git/**', '**/.models/**', '**/.keepone/**', '**/*.pdf', '**/*.md'] } }
})
