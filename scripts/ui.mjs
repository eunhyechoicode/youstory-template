// shadcn의 부품을 더하거나 새로 받습니다: npm run ui:add -- dialog
// 받은 파일의 지문을 components/ui.lock.json에 적어서, 나중에 손으로 고치면 테스트가 알 수 있게 합니다.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const names = process.argv.slice(2);
if (names.length > 0) {
  execFileSync('npx', ['shadcn', 'add', '--overwrite', ...names], { stdio: 'inherit' });
}
const lock = Object.fromEntries(readdirSync('components/ui').sort().map((file) =>
  [file, createHash('sha256').update(readFileSync(`components/ui/${file}`)).digest('hex')]));
writeFileSync('components/ui.lock.json', `${JSON.stringify(lock, null, 2)}\n`);
console.log(`components/ui.lock.json: ${Object.keys(lock).length} files`);
