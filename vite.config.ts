import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // prerender.mjs, sayfa ve dil paketlerini HTML'e önceden yüklemek için okur
  build: { manifest: true },
})
