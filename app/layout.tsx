// 테마는 이 파일(밝은/어두운 모드)과 index.css(색, 글꼴, 둥글기)가 정합니다.
// tweakcn에서 받은 index.css로 바꾸면 사이트 전체가 바뀝니다. 다른 곳에는 색이나 글꼴을 적지 않습니다.
// 글꼴은 컴퓨터에 있는 것을 쓰므로 내려받는 글꼴(next/font)이 없습니다.
// 모드는 쿠키에서 읽어 html의 class로 붙입니다. 모드를 바꾸는 단추는 이 class와 쿠키를 함께 바꿉니다.
import './index.css'
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'
import { THEME_COOKIE, toThemeMode } from './theme-mode'

export default async function RootLayout({ children }: { children: ReactNode }) {
  const mode = toThemeMode((await cookies()).get(THEME_COOKIE)?.value)
  return (
    <html lang="ko" className={`${mode} font-sans`}>
      <body>{children}</body>
    </html>
  )
}
