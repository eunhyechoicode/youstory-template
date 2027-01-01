// 가짜 구글을 켭니다: npm run dev가 부릅니다. 포트는 설정 OIDC_ISSUER의 것입니다.
import { createFakeGoogle } from './app.ts'
import { readSettings } from './config.ts'

const settings = readSettings()
// 이 컴퓨터에서만 접속할 수 있게 127.0.0.1로만 엽니다. localhost라고 쓰면 컴퓨터에 따라 ::1만 열려서 닿지 않을 때가 있습니다.
createFakeGoogle(settings).listen(Number(new URL(settings.issuer).port), '127.0.0.1', () => {
  console.log(`가짜 구글: ${settings.issuer}`)
})
