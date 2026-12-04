import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import uploadHandler from './api/upload.js'

function localUploadApiPlugin() {
  const middleware = (req, res, next) => {
    if (req.url && req.url.startsWith('/api/upload')) {
      uploadHandler(req, res)
      return
    }
    next()
  }

  return {
    name: 'local-upload-api-middleware',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localUploadApiPlugin()],
})
