// 주소와 화면의 짝. 새 화면은 여기에 한 줄을 더합니다.
// loader는 화면을 그리기 전에 서버에서 읽어 옵니다. 실패하면 ErrorPage가 대신 보입니다.
import { createBrowserRouter } from 'react-router'
import { ErrorPage, NotFoundPage } from './error-page'
import { HomePage, loadHome } from './pages/home-page'

export const router = createBrowserRouter([
  {
    ErrorBoundary: ErrorPage,
    children: [
      { path: '/', loader: loadHome, Component: HomePage },
      { path: '*', Component: NotFoundPage },
    ],
  },
])
