// server/openapi.json에서 화면이 서버를 부르는 코드(src/api/)를 만듭니다: make openapi
import { defineConfig } from '@hey-api/openapi-ts'

export default defineConfig({
  input: '../server/openapi.json',
  output: 'src/api',
  // 서버가 오류로 대답하면 던집니다. 그러면 화면마다 확인하지 않아도 오류 화면(error-page.tsx)이 받습니다.
  plugins: [{ name: '@hey-api/client-fetch', throwOnError: true }, '@hey-api/typescript', '@hey-api/sdk'],
})
