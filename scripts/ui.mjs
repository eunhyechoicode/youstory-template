// shadcn의 부품을 더하거나 새로 받습니다: npm run ui:add -- dialog
// 1. 받은 파일의 지문을 components/ui.lock.json에 적습니다. 나중에 손으로 고치면 테스트가 압니다.
// 2. components/index.ts를 다시 씁니다. 부품마다 한 줄이고, wrapper가 있으면 wrapper를 내보냅니다.
//    wrapper를 새로 만들었을 때는 이름 없이 실행합니다: npm run ui:add
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

export const INDEX_HEAD =
  '// 화면이 부품을 가져오는 곳은 여기 하나입니다. npm run ui:add가 씁니다. 손으로 고치지 않습니다.\n'

// 부품 하나에 한 줄. wrapper가 있으면 wrapper가 shadcn의 것을 대신합니다.
// 이름을 하나씩 적습니다: Next.js는 'use client' 파일을 export * 로 다시 내보내지 못합니다.
// 대문자로 시작하는 것(부품)만 내보냅니다. buttonVariants 같은 class 묶음은 화면에 주지 않습니다.
function componentsOf(file) {
  const source = readFileSync(file, 'utf8')
  const listed = [...source.matchAll(/export\s*\{([^}]*)\}/g)].flatMap((found) => found[1].split(','))
  const declared = [...source.matchAll(/export\s+(?:function|const)\s+(\w+)/g)].map((found) => found[1])
  return [...listed, ...declared]
    .map((name) => name.trim())
    .filter((name) => /^[A-Z]\w*$/.test(name))
    .sort()
}

export function indexSource() {
  const names = [...new Set([...readdirSync('components/ui'), ...readdirSync('components/wrappers')])]
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => file.slice(0, -'.tsx'.length))
    .sort()
  const from = (name) => (existsSync(`components/wrappers/${name}.tsx`) ? 'wrappers' : 'ui')
  const line = (name) =>
    `export { ${componentsOf(`components/${from(name)}/${name}.tsx`).join(', ')} } from './${from(name)}/${name}'\n`
  return INDEX_HEAD + names.map(line).join('')
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const names = process.argv.slice(2)
  if (names.length > 0) {
    execFileSync('npx', ['shadcn', 'add', '--overwrite', ...names], { stdio: 'inherit' })
  }
  const lock = Object.fromEntries(
    readdirSync('components/ui')
      .sort()
      .map((file) => [
        file,
        createHash('sha256')
          .update(readFileSync(`components/ui/${file}`))
          .digest('hex'),
      ]),
  )
  writeFileSync('components/ui.lock.json', `${JSON.stringify(lock, null, 2)}\n`)
  writeFileSync('components/index.ts', indexSource())
  console.log(`components/ui.lock.json and components/index.ts: ${Object.keys(lock).length} files`)
}
