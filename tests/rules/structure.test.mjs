// 폴더와 파일이 서로 이어지는 방향.
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { test } from 'node:test'
import { code, expectNone, importsOf, inFolder, isFolder, isTest } from '../helpers/repository.mjs'

// 뒤의 폴더가 앞의 폴더를 씁니다. 반대로는 쓰지 않습니다.
const ORDER = ['accounting', 'ranking', 'badges', 'placement']

// 다른 파일을 가져오지 않고 enum을 내놓는 파일. 화면의 코드에 함께 들어가도 서버의 다른 코드가 딸려 가지 않습니다.
const isOnlyEnums = (file) => {
  if (!existsSync(file)) return false
  const source = readFileSync(file, 'utf8')
  return /^export enum /m.test(source) && !/^import /m.test(source)
}

test('imports go in one direction', () => {
  const wrong = (file, path) => {
    if (file.startsWith('server/') && (/^(next|react|react-dom)(\/|$)/.test(path) || isFolder(path, 'app'))) return true
    if (file.startsWith('app/') && isFolder(path, 'server')) return basename(file) !== 'route.ts'
    // contract/는 서버와 화면이 함께 쓰는 약속입니다. 가져올 수 있는 것은 enum만 있는 파일뿐입니다.
    if (file.startsWith('contract/') && /^(\.\.|@)\//.test(path)) return !isOnlyEnums(join(dirname(file), path))
    const from = ORDER.indexOf(file.split('/')[1])
    return file.startsWith('server/') && from >= 0 && ORDER.slice(from + 1).some((later) => isFolder(path, later))
  }
  expectNone(
    code.flatMap(([file, source]) =>
      importsOf(source)
        .filter((path) => wrong(file, path))
        .map((path) => `${file} -> ${path}`),
    ),
    'Turn the import around.',
  )
})

test('a test stands beside its code and imports no other test', () => {
  const alone = [...inFolder('server'), ...inFolder('app'), ...inFolder('fake-google')]
    .map(([file]) => file)
    .filter(isTest)
    .filter((file) => !['.ts', '.tsx'].some((end) => existsSync(file.replace(/\.test\.\w+$/, end))))
  const shared = code
    .filter(([file]) => isTest(file))
    .flatMap(([file, source]) =>
      importsOf(source)
        .filter((path) => /\.test(\.\w+)?$/.test(path))
        .map((path) => `${file} -> ${path}`),
    )
  expectNone([...alone, ...shared], 'Give the test the name of its code file; put helpers in tests/helpers/.')
})
