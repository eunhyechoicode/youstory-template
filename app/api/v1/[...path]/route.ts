// /api/v1의 모든 요청을 server/의 앱에 넘기기만 합니다. 규칙은 여기에 쓰지 않습니다.
// server/를 다른 서버로 떼어 내면 이 파일을 지웁니다.
import { app } from '@/server/app'

const handle = (request: Request): Response | Promise<Response> => app.fetch(request)

export { handle as DELETE, handle as GET, handle as PATCH, handle as POST, handle as PUT }
