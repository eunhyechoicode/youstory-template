// Vite의 설정. 화면은 포트 3000에서 열리고, 서버로 가는 요청은 FastAPI로 넘깁니다.
// 그래서 브라우저가 보기에는 화면과 서버가 같은 사이트이고, 로그인 쿠키가 그대로 갑니다.
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// 서버가 받는 주소의 앞부분. PRD에 적힌 세 가지입니다.
const SERVER_PATHS = ['/api', '/auth', '/media']

export default defineConfig(({ mode }) => {
  // 값은 저장소 맨 위의 .env 한 파일에만 있습니다. 화면의 코드에는 넣지 않고 이 파일만 읽습니다.
  const { SERVER_PORT } = loadEnv(mode, '..', 'SERVER_PORT')
  if (!SERVER_PORT) throw new Error('설정이 없습니다: SERVER_PORT. make setup을 먼저 실행하세요.')
  const server = `http://127.0.0.1:${SERVER_PORT}`
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
      port: 3000,
      strictPort: true,
      proxy: Object.fromEntries(SERVER_PATHS.map((path) => [path, server])),
    },
  }
})
