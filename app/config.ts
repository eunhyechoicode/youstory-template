// 화면의 설정. 화면이 아는 설정은 서버의 주소 하나입니다.
// app/에서 process.env를 읽는 곳은 이 파일뿐입니다. server/를 떼어 내면 .env의 API_BASE_URL만 바꿉니다.
// 서버에서 그릴 때만 읽습니다. 브라우저는 언제나 같은 사이트의 주소(/api/v1/…)로 부릅니다.
export function apiBaseUrl(): string {
  const value = process.env.API_BASE_URL?.trim()
  if (!value) throw new Error('설정이 없습니다: API_BASE_URL. npm run setup을 먼저 실행하세요.')
  return value
}
