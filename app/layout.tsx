// 테마는 이 파일(밝은/어두운 모드)과 index.css(색, 글꼴, 둥글기)가 정합니다.
// tweakcn에서 받은 두 파일로 바꾸면 사이트 전체가 바뀝니다. 다른 곳에는 색이나 글꼴을 적지 않습니다.
// 글꼴은 컴퓨터에 있는 것을 쓰므로 내려받는 글꼴(next/font)이 없습니다.
import './index.css'
import type { ReactNode } from 'react'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className="dark font-sans">
      <body>{children}</body>
    </html>
  )
}
