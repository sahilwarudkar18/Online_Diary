import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// public/_headers lets the page talk to any Supabase or Render address.
// After a build, this narrows the rule to our own two servers.
function exactServers() {
  let config
  return {
    name: 'exact-servers',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    closeBundle() {
      const env = loadEnv(config.mode, config.envDir || config.root)
      const file = resolve(config.root, config.build.outDir, '_headers')
      let text = readFileSync(file, 'utf8')
      if (env.VITE_SUPABASE_URL) {
        text = text.replace('https://*.supabase.co', new URL(env.VITE_SUPABASE_URL.trim()).origin)
      }
      if (env.VITE_API_URL) {
        text = text.replace('https://*.onrender.com', new URL(env.VITE_API_URL.trim()).origin)
      }
      writeFileSync(file, text)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), exactServers()],
  // strictPort: stop instead of moving to another port, because the browser
  // keeps separate diary storage for each address.
  server: { port: 5001, strictPort: true },
})
