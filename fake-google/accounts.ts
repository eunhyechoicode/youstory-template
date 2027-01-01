// 가짜 구글에 있는 사람들. 테스트는 이 계정으로 로그인합니다.
import { createHash } from 'node:crypto'

export type Profile = { sub: string; email: string; email_verified: true; name: string }

export const ACCOUNTS = [
  { email: 'admin@example.com', name: '운영자' },
  { email: 'mina@example.com', name: '미나' },
  { email: 'joon@example.com', name: '준' },
]

// 구글의 sub는 한 사람에게 평생 같은 숫자입니다. 여기서는 이메일로 만들어서 다시 켜도 같습니다.
const subjectOf = (email: string): string =>
  BigInt(`0x${createHash('sha256').update(email).digest('hex').slice(0, 16)}`).toString()

export const profileOf = (email: string): Profile => ({
  sub: subjectOf(email),
  email,
  email_verified: true,
  name: ACCOUNTS.find((account) => account.email === email)?.name ?? email.split('@')[0] ?? email,
})
