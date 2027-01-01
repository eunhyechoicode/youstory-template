// 사람이 보는 화면 두 개: 계정 고르기와 오류. HTML만 만듭니다.
import { ACCOUNTS } from './accounts.ts'

// 요청에서 온 글자는 그대로 넣지 않습니다. HTML로 읽히지 않게 바꿉니다.
const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`)

const page = (body: string): string => `<!DOCTYPE html><html lang="ko"><meta charset="utf-8">
<meta name="viewport" content="width=device-width"><title>가짜 구글 로그인</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:400px;margin:48px auto;padding:0 16px}
button,input{font:inherit;width:100%;padding:12px;margin:4px 0;box-sizing:border-box;text-align:left}</style>
<body>${body}</body></html>`

/** 로그인 요청의 값을 숨은 칸에 담아 두고, 고른 계정과 함께 다시 보냅니다. */
export function accountsPage(query: URLSearchParams): string {
  const hidden = [...query]
    .map(([name, value]) => `<input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(value)}">`)
    .join('')
  const buttons = ACCOUNTS.map(
    ({ email, name }) =>
      `<button name="account" value="${email}" data-testid="account-${email}">${name} (${email})</button>`,
  ).join('')
  return page(`<h1>가짜 구글 로그인</h1><p>개발과 테스트에만 씁니다.</p>
<form method="post" action="/authorize">${hidden}${buttons}
<button name="account" value="" data-testid="account-cancel">취소</button></form>
<form method="post" action="/authorize">${hidden}<p><label>다른 이메일
<input name="account" type="email" required data-testid="account-other"></label></p>
<button data-testid="account-other-submit">이 이메일로 로그인</button></form>`)
}

export const errorPage = (code: string, message: string): string =>
  page(`<h1>로그인할 수 없습니다</h1><p>${escapeHtml(code)}: ${escapeHtml(message)}</p>`)
