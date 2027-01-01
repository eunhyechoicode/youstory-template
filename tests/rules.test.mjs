// AGENTS.md의 규칙 가운데 기계가 확인할 수 있는 것. build 없이 실행합니다: node --test tests/rules.test.mjs
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { basename } from 'node:path'
import { test } from 'node:test'
import { indexSource } from '../scripts/ui.mjs'

const MAX_LINES = 300
// 바꾼 옛 이름. 코드와 문서에 다시 나오면 안 됩니다.
const OLD_NAMES = ['DATABASE_URL', 'roles.ts', 'store.ts', 'server.mjs', 'FAKE_GOOGLE_PORT']
// 뒤의 폴더가 앞의 폴더를 씁니다. 반대로는 쓰지 않습니다.
const ORDER = ['accounting', 'ranking', 'badges', 'placement']

const SELF = 'tests/rules.test.mjs'
// 도구가 쓰는 파일과 shadcn의 부품. 우리가 쓴 코드가 아니라서 규칙을 적용하지 않습니다.
const GENERATED = /(^|\/)(package-lock\.json|openapi\.json|ui\.lock\.json|next-env\.d\.ts|[\w-]+\.generated\.ts)$|^components\/ui\/|^server\/db\/migrations\//
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\0')
  .filter((file) => file && existsSync(file) && !GENERATED.test(file))
const isText = (file) => /\.(tsx?|mjs|js|json|md|html|ya?ml|sql|css|sh)$|(^|\/)(\.[\w.-]+|[A-Z]\w*)$/.test(file)
const isCode = (file) => /\.(tsx?|mjs|js)$/.test(file)
const isTest = (file) => /\.test\.\w+$/.test(file)
const text = new Map(files.filter(isText).map((file) => [file, readFileSync(file, 'utf8')]))
const code = [...text].filter(([file]) => isCode(file))
const inFolder = (folder) => code.filter(([file]) => file.startsWith(`${folder}/`))

const importsOf = (source) =>
  [...source.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g)].map((match) => match[1])
const literalsOf = (source) => [...source.matchAll(/(['"`])((?:(?!\1).)*)\1/g)].map((match) => match[2])
const isFolder = (path, folder) => new RegExp(`(^|[/@])${folder}(/|$)`).test(path)

function expectNone(found, rule) {
  assert.deepEqual(found, [], `${rule}\n${found.join('\n')}\n`)
}

test('a code file has at most 300 lines', () => {
  const long = code.map(([file, source]) => [file, source.trimEnd().split('\n').length]).filter(([, lines]) => lines > MAX_LINES)
  expectNone(long.map(([file, lines]) => `${file}: ${lines} lines`), 'Split the file by role.')
})

test('no e-mail address or home folder of a real person', () => {
  const found = [...text].flatMap(([file, source]) => [
    ...[...source.matchAll(/[\w.+-]+@([\w-]+\.)+[a-z]{2,}/gi)].map(([value]) => value).filter((value) => !/@(\w+\.)*example\.(com|org|net)$/i.test(value)),
    ...[...source.matchAll(/(\/Users\/|\/home\/|C:\\Users\\)\w+/g)].map(([value]) => value),
  ].map((value) => `${file}: ${value}`))
  expectNone(found.filter((line) => !line.startsWith(SELF)), 'Use example.com and relative paths.')
})

test('the version of Node stands only in .tool-versions', () => {
  const again = files.filter((file) => /^\.(nvmrc|node-version)$/.test(basename(file)))
  const written = [...text].filter(([file, source]) =>
    file !== SELF && /\bnode-version\s*:|\bFROM\s+node:|image:\s*node:|"engines"\s*:|"volta"\s*:/.test(source)).map(([file]) => file)
  expectNone([...again, ...written], 'Read .tool-versions instead.')
})

test('only config.ts reads process.env', () => {
  const found = [...inFolder('server'), ...inFolder('app'), ...inFolder('fake-google')]
    .filter(([file, source]) => /\bprocess\.env\b/.test(source) && !['server/config.ts', 'app/config.ts', 'fake-google/config.ts'].includes(file))
  expectNone(found.map(([file]) => file), 'Use getConfig().')
})

test('only clock.ts asks for the time', () => {
  const found = inFolder('server').filter(([file, source]) => {
    if (isTest(file) || file === 'server/clock.ts') return false
    // 코드의 now()는 clock.ts의 것이라 괜찮고, 글자 안의 now()는 SQL입니다.
    const sql = source.match(/\.defaultNow\(\)/) ? 'now()' : [...source.matchAll(/`[^`]*`|'[^'\n]*'|"[^"\n]*"/g)].map(([value]) => value).join('\n')
    return /\bDate\.now\(|\bnew Date\(\s*\)/.test(source) || /\bnow\(\)|\bcurrent_(timestamp|date)\b/i.test(sql)
  })
  expectNone(found.map(([file]) => file), 'Take the time from clock.ts and give it to SQL as a parameter.')
})

test('no way around the types or the lint', () => {
  const found = code.filter(([file, source]) => file !== SELF && /@ts-ignore|@ts-expect-error|@ts-nocheck|eslint-disable|(:|\bas|<)\s*any\b/.test(source))
  expectNone(found.map(([file]) => file), 'Give it its real type.')
})

test('a word of an enum is not typed again', () => {
  const body = /\benum\s+\w+\s*\{[^}]*\}/g
  const words = new Set(inFolder('server').flatMap(([, source]) => (source.match(body) ?? []).flatMap(literalsOf)))
  const found = inFolder('server').filter(([file]) => !isTest(file)).flatMap(([file, source]) =>
    literalsOf(source.replace(body, '')).filter((word) => words.has(word)).map((word) => `${file}: '${word}'`))
  expectNone(found, 'Use the member of the enum.')
})

test('no game id in server/ or app/', () => {
  const ids = new Set(existsSync('games') ? readdirSync('games', { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name) : [])
  const found = [...inFolder('server'), ...inFolder('app')].filter(([file]) => !isTest(file)).flatMap(([file, source]) =>
    literalsOf(source).filter((word) => ids.has(word)).map((word) => `${file}: '${word}'`))
  expectNone(found, 'Read game.json instead.')
})

test('imports go in one direction', () => {
  const wrong = (file, path) => {
    if (file.startsWith('server/') && (/^(next|react|react-dom)(\/|$)/.test(path) || isFolder(path, 'app'))) return true
    if (file.startsWith('app/') && isFolder(path, 'server')) return basename(file) !== 'route.ts'
    const from = ORDER.indexOf(file.split('/')[1])
    return file.startsWith('server/') && from >= 0 && ORDER.slice(from + 1).some((later) => isFolder(path, later))
  }
  expectNone(code.flatMap(([file, source]) => importsOf(source).filter((path) => wrong(file, path)).map((path) => `${file} -> ${path}`)), 'Turn the import around.')
})

test('a test stands beside its code and imports no other test', () => {
  const alone = [...inFolder('server'), ...inFolder('app'), ...inFolder('fake-google')].map(([file]) => file).filter(isTest)
    .filter((file) => !['.ts', '.tsx'].some((end) => existsSync(file.replace(/\.test\.\w+$/, end))))
  const shared = code.filter(([file]) => isTest(file))
    .flatMap(([file, source]) => importsOf(source).filter((path) => /\.test(\.\w+)?$/.test(path)).map((path) => `${file} -> ${path}`))
  expectNone([...alone, ...shared], 'Give the test the name of its code file; put helpers in tests/helpers/.')
})

test('a comment is in Korean', () => {
  // 주석은 이 저장소의 주인이 읽고 배우는 글입니다. 영어 낱말이 넷 이상이고 한글이 없으면 영어 주석으로 봅니다.
  const english = (line) => /^\s*(\/\/|\/?\*+|#)\s/.test(line) && !/[가-힣]/.test(line) && (line.match(/\b[A-Za-z]{2,}\b/g) ?? []).length >= 4
  const found = [...text].filter(([file]) => isCode(file) || /\.(ya?ml|sh|css)$|^\.githooks\//.test(file))
    .flatMap(([file, source]) => source.split('\n').filter(english).map((line) => `${file}: ${line.trim()}`))
  expectNone(found, 'Write the comment in Korean.')
})

test('an old name does not come back', () => {
  const found = [...text].filter(([file]) => file !== SELF).flatMap(([file, source]) =>
    OLD_NAMES.filter((name) => new RegExp(`(?<![\\w-])${name.replaceAll('.', '\\.')}(?!\\w)`).test(source)).map((name) => `${file}: ${name}`))
  expectNone(found, 'Use the new name.')
})

test('a component of shadcn is as shadcn made it', () => {
  const lock = JSON.parse(readFileSync('components/ui.lock.json', 'utf8'))
  const now = Object.fromEntries(readdirSync('components/ui').sort().map((file) =>
    [file, createHash('sha256').update(readFileSync(`components/ui/${file}`)).digest('hex')]))
  const changed = [...new Set([...Object.keys(lock), ...Object.keys(now)])].filter((file) => lock[file] !== now[file])
  expectNone(changed.map((file) => `components/ui/${file}`), 'Do not edit it: change the wrapper. Get it again with npm run ui:add -- <name>.')
})

test('components/index.ts gives every component, the wrapper first', () => {
  assert.equal(readFileSync('components/index.ts', 'utf8'), indexSource(), 'Run npm run ui:add.')
})

test('a screen takes components only from @/components and gives them no className', () => {
  const screens = inFolder('app')
  const inside = screens.filter(([, source]) => importsOf(source).some((path) => /components\/(ui|wrappers)(\/|$)/.test(path))).map(([file]) => `${file}: import from @/components`)
  const styled = screens.flatMap(([file, source]) =>
    [...source.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]@\/components['"]/g)].flatMap((found) => found[1].split(',').map((name) => name.trim().split(/\s+as\s+/).pop()).filter(Boolean))
      .filter((name) => new RegExp(`<${name}\\b[^<>]*\\sclassName=`).test(source)).map((name) => `${file}: <${name} className>`))
  expectNone([...inside, ...styled], 'Import from @/components. To change the look, write a wrapper in components/wrappers/.')
})

test('only a wrapper uses a component of shadcn, and takes no className', () => {
  const found = code.filter(([file]) => !file.startsWith('components/wrappers/') && file !== 'components/index.ts')
    .filter(([, source]) => importsOf(source).some((path) => /(^|\/)components\/ui(\/|$)|^\.\.?\/ui\//.test(path))).map(([file]) => file)
  const open = inFolder('components/wrappers').filter(([, source]) => /\bclassName\s*[,}:?]|\{\s*\.\.\.props\s*\}\s*className/.test(source.replace(/Omit<[^>]*>[^>]*>/g, '').replace(/^\s*<\w+ className=.*$/gm, ''))).map(([file]) => `${file}: takes className`)
  expectNone([...found, ...open], 'Use or write a wrapper in components/wrappers/ with named props.')
})

test('colours and fonts come only from the theme', () => {
  const palette = 'red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone|black|white'
  const colour = new RegExp(`#[0-9a-f]{3,8}\\b|\\b(rgba?|hsla?|oklch|oklab)\\(|\\b[a-z]+-(${palette})(-\\d{2,3})?(?![\\w-])|next/font|font-family`, 'i')
  const found = [...text].filter(([file]) => /^(app|components\/wrappers)\//.test(file) && !['app/index.css', 'app/layout.tsx'].includes(file))
    .filter(([, source]) => colour.test(source)).map(([file]) => file)
  expectNone(found, 'Use a name of the theme, such as bg-primary or text-muted-foreground.')
})
