// 한 가지는 한곳에만: 설정, 시각, 버전, enum의 낱말, 게임의 이름.
import { existsSync, readdirSync } from 'node:fs'
import { basename } from 'node:path'
import { test } from 'node:test'
import { code, expectNone, files, inFolder, isRuleFile, isTest, literalsOf, text } from '../helpers/repository.mjs'

test('the version of Node stands only in .tool-versions', () => {
  const again = files.filter((file) => /^\.(nvmrc|node-version)$/.test(basename(file)))
  const written = [...text]
    .filter(
      ([file, source]) =>
        !isRuleFile(file) && /\bnode-version\s*:|\bFROM\s+node:|image:\s*node:|"engines"\s*:|"volta"\s*:/.test(source),
    )
    .map(([file]) => file)
  expectNone([...again, ...written], 'Read .tool-versions instead.')
})

test('only config.ts reads process.env', () => {
  const found = [...inFolder('server'), ...inFolder('app'), ...inFolder('fake-google')].filter(
    ([file, source]) =>
      /\bprocess\.env\b/.test(source) && !['server/config.ts', 'app/config.ts', 'fake-google/config.ts'].includes(file),
  )
  expectNone(
    found.map(([file]) => file),
    'Use getConfig().',
  )
})

test('only clock.ts asks for the time', () => {
  const found = inFolder('server').filter(([file, source]) => {
    if (isTest(file) || file === 'server/clock.ts') return false
    // 코드의 now()는 clock.ts의 것이라 괜찮고, 글자 안의 now()는 SQL입니다.
    const sql = source.match(/\.defaultNow\(\)/)
      ? 'now()'
      : [...source.matchAll(/`[^`]*`|'[^'\n]*'|"[^"\n]*"/g)].map(([value]) => value).join('\n')
    return /\bDate\.now\(|\bnew Date\(\s*\)/.test(source) || /\bnow\(\)|\bcurrent_(timestamp|date)\b/i.test(sql)
  })
  expectNone(
    found.map(([file]) => file),
    'Take the time from clock.ts and give it to SQL as a parameter.',
  )
})

test('a word of an enum is not typed again', () => {
  const body = /\benum\s+\w+\s*\{[^}]*\}/g
  const words = new Set(inFolder('server').flatMap(([, source]) => (source.match(body) ?? []).flatMap(literalsOf)))
  const found = inFolder('server')
    .filter(([file]) => !isTest(file))
    .flatMap(([file, source]) =>
      literalsOf(source.replace(body, ''))
        .filter((word) => words.has(word))
        .map((word) => `${file}: '${word}'`),
    )
  expectNone(found, 'Use the member of the enum.')
})

test('no game id in server/ or app/', () => {
  const ids = new Set(
    existsSync('games')
      ? readdirSync('games', { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .map((entry) => entry.name)
      : [],
  )
  const found = [...inFolder('server'), ...inFolder('app')]
    .filter(([file]) => !isTest(file))
    .flatMap(([file, source]) =>
      literalsOf(source)
        .filter((word) => ids.has(word))
        .map((word) => `${file}: '${word}'`),
    )
  expectNone(found, 'Read game.json instead.')
})

test('an address of the API is written once, in contract/', () => {
  // 서버와 화면이 주소를 따로 적으면 오타로 달라집니다. 둘 다 contract/의 endpoint를 씁니다.
  const found = code
    .filter(([file]) => !file.startsWith('contract/') && !isRuleFile(file))
    .filter(([, source]) => literalsOf(source).some((literal) => /\/api\/v\d/.test(literal)))
    .map(([file]) => file)
  expectNone(found, 'Use the endpoint of contract/, or API_V1.')
})

test('AGENTS.md holds only what we wrote', () => {
  const config = text.get('next.config.ts') ?? ''
  const found = [
    ...(/agentRules: false/.test(config) && /agentUpgrade: false/.test(config) ? [] : ['next.config.ts']),
    ...(/nextjs-agent/.test(text.get('AGENTS.md') ?? '') ? ['AGENTS.md'] : []),
  ]
  expectNone(found, 'next dev must not write into AGENTS.md: keep agentRules and agentUpgrade off.')
})
