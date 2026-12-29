import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // strictPort: stop instead of moving to another port, because the browser
  // keeps separate diary storage for each address.
  server: { port: 5001, strictPort: true },
})
