// 설정과 secrets의 source of truth. process.env는 이 파일만 읽습니다.
// 값은 .env(이 컴퓨터)나 서버의 환경 변수(실제 서비스)에 있고, 이 파일에는 이름과 뜻만 있습니다.

/** 화면이나 로그에 찍혀도 값이 보이지 않습니다. 쓸 때만 reveal()을 부릅니다. */
export class Secret {
  readonly #value: string
  constructor(value: string) {
    this.#value = value
  }
  reveal(): string {
    return this.#value
  }
  toString(): string {
    return '[secret]'
  }
  toJSON(): string {
    return '[secret]'
  }
  [Symbol.for('nodejs.util.inspect.custom')](): string {
    return '[secret]'
  } // console.log
}

type Env = Record<string, string | undefined>

export function readConfig(env: Env) {
  const wrong: string[] = []
  const text = (name: string): string => {
    const value = env[name]?.trim()
    if (!value) wrong.push(`${name} (비어 있음)`)
    return value ?? ''
  }
  const secret = (name: string) => new Secret(text(name))
  const port = (name: string): number => {
    const value = text(name)
    if (value && !(/^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 65535)) wrong.push(`${name} (1~65535)`)
    return Number(value)
  }
  const flag = (name: string): boolean => {
    const value = text(name)
    if (value && value !== '0' && value !== '1') wrong.push(`${name} (0이나 1)`)
    return value === '1'
  }

  const config = {
    oidc: {
      issuer: text('OIDC_ISSUER'), // 가짜 구글이나 진짜 구글의 주소
      clientId: text('OIDC_CLIENT_ID'),
      clientSecret: secret('OIDC_CLIENT_SECRET'),
      redirectUri: text('OIDC_REDIRECT_URI'),
    },
    adminEmails: text('ADMIN_EMAILS')
      .split(',')
      .map((email) => email.trim().toLowerCase()), // 쉼표로 나눔
    db: {
      host: text('DB_HOST'),
      port: port('DB_PORT'),
      database: text('DB_NAME'),
      user: text('DB_USER'),
      password: secret('DB_PASSWORD'),
    },
    dataDir: text('DATA_DIR'), // 영상과 표지
    gamesDir: text('GAMES_DIR'), // 게임 폴더
    testMode: flag('TEST_MODE'), // 1이면 테스트용 시계가 열림
  }
  // 이름과 허용되는 값만 말합니다. 적힌 값은 secret일 수 있어서 말하지 않습니다.
  if (wrong.length > 0) throw new Error(`설정이 없거나 틀렸습니다: ${wrong.join(', ')}`)
  return config
}

export type Config = ReturnType<typeof readConfig>

let config: Config | undefined

/** Singleton: 처음 부를 때 한 번만 읽습니다. */
export const getConfig = (): Config => (config ??= readConfig(process.env))
