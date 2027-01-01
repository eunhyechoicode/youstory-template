// 화면이 시작하는 곳. 그리기 전에 모드를 먼저 붙여서 색이 깜빡이지 않습니다.
import './index.css'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { router } from './router'
import { applyThemeMode, readThemeMode } from './theme-mode'

applyThemeMode(readThemeMode())

const root = document.getElementById('root')
if (!root) throw new Error('index.html에 id가 root인 곳이 없습니다.')
createRoot(root).render(<RouterProvider router={router} />)
