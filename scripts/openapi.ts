// 서버의 주소와 모양을 server/openapi.json에 씁니다: npm run openapi
// contract/나 주소를 고친 뒤에 실행합니다. FastAPI로 옮길 때 이 파일이 설계도입니다.
import { writeFileSync } from 'node:fs'
import { openApiDocument } from '../server/app.ts'

writeFileSync('server/openapi.json', `${JSON.stringify(openApiDocument(), null, 2)}\n`)
console.log('server/openapi.json을 썼습니다.')
