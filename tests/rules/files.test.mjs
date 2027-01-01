// 파일 하나하나가 지키는 규칙: 길이, 이름, 주석, 옛 이름, 진짜 값.
import { test } from 'node:test'
import { code, expectNone, files, isCode, isRuleFile, text } from '../helpers/repository.mjs'

const MAX_LINES = 300
// 바꾼 옛 이름. 코드와 문서에 다시 나오면 안 됩니다.
const OLD_NAMES = [
  'DATABASE_URL',
  'roles.ts',
  'store.ts',
  'server.mjs',
  'FAKE_GOOGLE_PORT',
  'rules.test.mjs',
  'database-dependency.ts',
]

test('a code file has at most 300 lines', () => {
  const long = code
    .map(([file, source]) => [file, source.trimEnd().split('\n').length])
    .filter(([, lines]) => lines > MAX_LINES)
  expectNone(
    long.map(([file, lines]) => `${file}: ${lines} lines`),
    'Split the file by role.',
  )
})

test('no e-mail address or home folder of a real person', () => {
  const found = [...text].flatMap(([file, source]) =>
    [
      ...[...source.matchAll(/[\w.+-]+@([\w-]+\.)+[a-z]{2,}/gi)]
        .map(([value]) => value)
        .filter((value) => !/@(\w+\.)*example\.(com|org|net)$/i.test(value)),
      ...[...source.matchAll(/(\/Users\/|\/home\/|C:\\Users\\)\w+/g)].map(([value]) => value),
    ].map((value) => `${file}: ${value}`),
  )
  expectNone(
    found.filter((line) => !line.startsWith('tests/rules/')),
    'Use example.com and relative paths.',
  )
})

test('no way around the types or the lint', () => {
  const found = code.filter(
    ([file, source]) =>
      !isRuleFile(file) && /@ts-ignore|@ts-expect-error|@ts-nocheck|eslint-disable|(:|\bas|<)\s*any\b/.test(source),
  )
  expectNone(
    found.map(([file]) => file),
    'Give it its real type.',
  )
})

test('a file has a name in kebab-case and says what it does', () => {
  // 대문자 이름은 도구가 정한 것(README.md, AGENTS.md)만 씁니다. utils 같은 이름은 무엇이든 들어가는 서랍이 됩니다.
  const ours = files.filter((file) => /^(app|components\/wrappers|server|fake-google|scripts|tests)\//.test(file))
  const shaped = ours.filter(
    (file) =>
      !file
        .split('/')
        .every((part) =>
          /^(\[{1,2}(\.\.\.)?[a-z][a-zA-Z]*\]{1,2}|\(?_?[a-z0-9]+(-[a-z0-9]+)*\)?(\.[a-z0-9]+)*|[A-Z]+\.md)$/.test(
            part,
          ),
        ),
  )
  const vague = ours.filter((file) =>
    /(^|\/)(utils?|helpers?|common|misc|shared|lib|types?|constants?)(\.\w+)+$/.test(file),
  )
  expectNone([...shaped, ...vague], 'Use kebab-case, and name the file after the one thing it does.')
})

test('only a file that Next.js or a tool reads has a default export', () => {
  const allowed =
    /^app\/(.*\/)?(page|layout|loading|error|not-found|template|default)\.tsx$|(^|\/)[\w.-]+\.config\.(ts|mjs)$/
  const found = code
    .filter(([file, source]) => !allowed.test(file) && /^export\s+default\b/m.test(source))
    .map(([file]) => file)
  expectNone(found, 'Export by name.')
})

test('a comment is in Korean', () => {
  // 주석은 이 저장소의 주인이 읽고 배우는 글입니다. 영어 낱말이 넷 이상이고 한글이 없으면 영어 주석으로 봅니다.
  const english = (line) =>
    /^\s*(\/\/|\/?\*+|#)\s/.test(line) && !/[가-힣]/.test(line) && (line.match(/\b[A-Za-z]{2,}\b/g) ?? []).length >= 4
  const found = [...text]
    .filter(([file]) => isCode(file) || /\.(ya?ml|sh|css)$|^\.githooks\//.test(file))
    .flatMap(([file, source]) =>
      source
        .split('\n')
        .filter(english)
        .map((line) => `${file}: ${line.trim()}`),
    )
  expectNone(found, 'Write the comment in Korean.')
})

test('an old name does not come back', () => {
  const found = [...text]
    .filter(([file]) => !isRuleFile(file))
    .flatMap(([file, source]) =>
      OLD_NAMES.filter((name) => new RegExp(`(?<![\\w-])${name.replaceAll('.', '\\.')}(?!\\w)`).test(source)).map(
        (name) => `${file}: ${name}`,
      ),
    )
  expectNone(found, 'Use the new name.')
})
