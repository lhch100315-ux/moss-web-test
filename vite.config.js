import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// 개발 서버에서 /api 요청을 백엔드로 전달합니다. (CORS 우회)
// 서버 주소는 .env 의 VITE_API_BASE_URL 로 바꿀 수 있고, 없으면 기본 서버를 씁니다.
const DEFAULT_API_TARGET = 'https://moss.https.gsmsv.site'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: {
      proxy: {
        '/api': {
          target: env.VITE_API_BASE_URL || DEFAULT_API_TARGET,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.removeHeader('Origin')
              proxyReq.removeHeader('Referer')
            })
          },
        },
      },
    },
  }
})
