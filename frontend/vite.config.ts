import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const base = process.env.GITHUB_ACTIONS === 'true'
  ? '/universal-interview/'
  : '/'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base,
})
