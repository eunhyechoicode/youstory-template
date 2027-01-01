// 밝은 모드와 어두운 모드. 모드의 이름, 쿠키의 이름, 처음 값을 아는 곳은 이 파일뿐입니다.
// 모드는 html의 class 하나입니다. index.css가 그 class를 보고 색을 바꿉니다.
// 쿠키에 두는 이유: 서버가 첫 화면을 그릴 때 이미 모드를 알아서, 색이 깜빡이지 않습니다.
export enum ThemeMode {
  Dark = 'dark',
  Light = 'light',
}

export const THEME_COOKIE = 'theme'

const FIRST_THEME_MODE = ThemeMode.Dark

export function toThemeMode(value: string | undefined): ThemeMode {
  return Object.values(ThemeMode).find((mode) => mode === value) ?? FIRST_THEME_MODE
}
