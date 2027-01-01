// 밝은 모드와 어두운 모드. 모드의 이름, 저장하는 자리, 처음 값을 아는 곳은 이 파일뿐입니다.
// 모드는 html의 class 하나입니다. index.css가 그 class를 보고 색을 바꿉니다.
// 고른 모드는 브라우저의 localStorage에 둡니다. 서버와 데이터베이스는 모드를 모릅니다.
export enum ThemeMode {
  Dark = 'dark',
  Light = 'light',
}

const THEME_STORAGE_KEY = 'theme'
const FIRST_THEME_MODE = ThemeMode.Dark
const MODES = Object.values(ThemeMode)

export function toThemeMode(value: string | null): ThemeMode {
  return MODES.find((mode) => mode === value) ?? FIRST_THEME_MODE
}

export function readThemeMode(): ThemeMode {
  return toThemeMode(localStorage.getItem(THEME_STORAGE_KEY))
}

/** html의 class와 저장된 값을 함께 바꿉니다. 모드를 바꾸는 단추는 이 함수를 부릅니다. */
export function applyThemeMode(mode: ThemeMode): void {
  document.documentElement.classList.remove(...MODES)
  document.documentElement.classList.add(mode)
  localStorage.setItem(THEME_STORAGE_KEY, mode)
}
