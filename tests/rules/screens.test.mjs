// 화면의 규칙: shadcn의 파일, 부품의 문, 테마, 서버를 부르는 곳.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { indexSource } from '../../scripts/ui.mjs'
import { code, expectNone, importsOf, inFolder, isTest, text } from '../helpers/repository.mjs'

test('a screen calls the server only through app/api.ts', () => {
  const found = inFolder('app')
    .filter(
      ([file, source]) =>
        !['app/api.ts'].includes(file) &&
        !isTest(file) &&
        !/(^|\/)route\.ts$/.test(file) &&
        /\bfetch\s*\(/.test(source),
    )
    .map(([file]) => file)
  expectNone(found, 'Add a function to app/api.ts and call that.')
})

test('a component of shadcn is as shadcn made it', () => {
  const lock = JSON.parse(readFileSync('components/ui.lock.json', 'utf8'))
  const now = Object.fromEntries(
    readdirSync('components/ui')
      .sort()
      .map((file) => [
        file,
        createHash('sha256')
          .update(readFileSync(`components/ui/${file}`))
          .digest('hex'),
      ]),
  )
  const changed = [...new Set([...Object.keys(lock), ...Object.keys(now)])].filter((file) => lock[file] !== now[file])
  expectNone(
    changed.map((file) => `components/ui/${file}`),
    'Do not edit it: change the wrapper. Get it again with npm run ui:add -- <name>.',
  )
})

test('components/index.ts gives every component, the wrapper first', () => {
  assert.equal(readFileSync('components/index.ts', 'utf8'), indexSource(), 'Run npm run ui:add.')
})

test('a screen takes components only from @/components and gives them no className', () => {
  const screens = inFolder('app')
  const inside = screens
    .filter(([, source]) => importsOf(source).some((path) => /components\/(ui|wrappers)(\/|$)/.test(path)))
    .map(([file]) => `${file}: import from @/components`)
  const styled = screens.flatMap(([file, source]) =>
    [...source.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]@\/components['"]/g)]
      .flatMap((found) =>
        found[1]
          .split(',')
          .map((name) =>
            name
              .trim()
              .split(/\s+as\s+/)
              .pop(),
          )
          .filter(Boolean),
      )
      .filter((name) => new RegExp(`<${name}\\b[^<>]*\\sclassName=`).test(source))
      .map((name) => `${file}: <${name} className>`),
  )
  expectNone(
    [...inside, ...styled],
    'Import from @/components. To change the look, write a wrapper in components/wrappers/.',
  )
})

test('only a wrapper uses a component of shadcn, and takes no className', () => {
  const found = code
    .filter(([file]) => !file.startsWith('components/wrappers/') && file !== 'components/index.ts')
    .filter(([, source]) => importsOf(source).some((path) => /(^|\/)components\/ui(\/|$)|^\.\.?\/ui\//.test(path)))
    .map(([file]) => file)
  const open = inFolder('components/wrappers')
    .filter(([, source]) =>
      /\bclassName\s*[,}:?]|\{\s*\.\.\.props\s*\}\s*className/.test(
        source.replace(/Omit<[^>]*>[^>]*>/g, '').replace(/^\s*<\w+ className=.*$/gm, ''),
      ),
    )
    .map(([file]) => `${file}: takes className`)
  expectNone([...found, ...open], 'Use or write a wrapper in components/wrappers/ with named props.')
})

test('colours and fonts come only from the theme', () => {
  const palette =
    'red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone|black|white'
  const colour = new RegExp(
    `#[0-9a-f]{3,8}\\b|\\b(rgba?|hsla?|oklch|oklab)\\(|\\b[a-z]+-(${palette})(-\\d{2,3})?(?![\\w-])|next/font|font-family`,
    'i',
  )
  const found = [...text]
    .filter(
      ([file]) => /^(app|components\/wrappers)\//.test(file) && !['app/index.css', 'app/layout.tsx'].includes(file),
    )
    .filter(([, source]) => colour.test(source))
    .map(([file]) => file)
  expectNone(found, 'Use a name of the theme, such as bg-primary or text-muted-foreground.')
})

// 모드를 아는 곳은 app/theme-mode.ts와 테마 파일 둘뿐입니다. 화면은 테마의 이름만 쓰므로 모드마다 색을 따로 적지 않습니다.
test('the mode of the theme is known in one place', () => {
  const themeFiles = ['app/index.css', 'app/layout.tsx', 'app/theme-mode.ts']
  const second = /\bdark:|['"`](dark|light)['"`]|localStorage|prefers-color-scheme|next-themes/
  const found = [...text]
    .filter(
      ([file]) =>
        /^(app|components\/wrappers)\//.test(file) &&
        /\.(tsx?|css)$/.test(file) &&
        !themeFiles.includes(file) &&
        !isTest(file),
    )
    .filter(([, source]) => second.test(source))
    .map(([file]) => file)
  assert.ok(
    !readFileSync('package.json', 'utf8').includes('next-themes'),
    'The mode is a cookie and a class: no next-themes.',
  )
  expectNone(found, 'Use ThemeMode of app/theme-mode.ts and a name of the theme. Write no dark: class.')
})
