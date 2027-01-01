// 규칙 테스트가 함께 쓰는 것: 저장소의 파일 목록과 글자를 읽는 도우미.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

// 규칙 테스트 자신. 찾는 글자가 테스트 안에 적혀 있으므로 몇몇 규칙에서 뺍니다.
export const isRuleFile = (file) => file.startsWith('tests/rules/')
// 도구가 쓰는 파일과 shadcn의 부품. 우리가 쓴 코드가 아니라서 규칙을 적용하지 않습니다.
const GENERATED =
  /(^|\/)(package-lock\.json|openapi\.json|ui\.lock\.json|next-env\.d\.ts|[\w-]+\.generated\.ts)$|^components\/ui\/|^server\/db\/migrations\//
export const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  encoding: 'utf8',
})
  .split('\0')
  .filter((file) => file && existsSync(file) && !GENERATED.test(file))
const isText = (file) => /\.(tsx?|mjs|js|json|md|html|ya?ml|sql|css|sh)$|(^|\/)(\.[\w.-]+|[A-Z]\w*)$/.test(file)
export const isCode = (file) => /\.(tsx?|mjs|js)$/.test(file)
export const isTest = (file) => /\.test\.\w+$/.test(file)
export const text = new Map(files.filter(isText).map((file) => [file, readFileSync(file, 'utf8')]))
export const code = [...text].filter(([file]) => isCode(file))
export const inFolder = (folder) => code.filter(([file]) => file.startsWith(`${folder}/`))

export const importsOf = (source) =>
  [...source.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g)].map((match) => match[1])
export const literalsOf = (source) => [...source.matchAll(/(['"`])((?:(?!\1).)*)\1/g)].map((match) => match[2])
export const isFolder = (path, folder) => new RegExp(`(^|[/@])${folder}(/|$)`).test(path)

export function expectNone(found, rule) {
  assert.deepEqual(found, [], `${rule}\n${found.join('\n')}\n`)
}
