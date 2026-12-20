import { defineConfig, type Plugin } from 'vite'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { handleApiRequest } from './src/worker-api'

function liveGitHubDevPlugin(): Plugin {
  return {
    name: 'live-github-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url ?? '/'
        const origin = `http://${req.headers.host ?? '127.0.0.1:5173'}`
        const parsed = new URL(rawUrl, origin)
        if (parsed.pathname !== '/api/github') {
          next()
          return
        }

        const headers = new Headers()
        for (const [key, value] of Object.entries(req.headers)) {
          if (value === undefined) continue
          headers.set(key, Array.isArray(value) ? value.join(', ') : value)
        }

        const method = req.method ?? 'GET'
        const apiResponse = await handleApiRequest(
          new Request(parsed.toString(), { method, headers }),
          {},
        )
        if (!apiResponse) {
          next()
          return
        }

        res.statusCode = apiResponse.status
        apiResponse.headers.forEach((value, key) => {
          res.setHeader(key, value)
        })
        if (method === 'HEAD') {
          res.end()
          return
        }
        const body = Buffer.from(await apiResponse.arrayBuffer())
        res.end(body)
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
    ...(mode === 'live' ? [liveGitHubDevPlugin()] : []),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
}))
