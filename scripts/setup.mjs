// 저장소를 받은 뒤, 그리고 설정이 늘었을 때 실행합니다: npm run setup
// 1. .env.example에 있는데 .env에 없는 이름을 더합니다. 있는 값은 바꾸지 않습니다.
//    환경 변수로 받은 값이 있으면 그 값을 적습니다. 팀 컨테이너의 DB_PASSWORD가 그렇습니다.
// 2. commit할 때마다 secret을 찾는 hook을 켭니다.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { appendFileSync, chmodSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { parseEnv } from 'node:util';

// .env.local 같은 파일이 있으면 Next.js는 그것을, 데이터베이스는 .env를 읽어서 값이 서로 달라집니다.
const others = readdirSync('.').filter((name) => name.startsWith('.env.') && name !== '.env.example');
if (others.length > 0) {
  console.error(`값은 .env 한 파일에만 둡니다. 옮긴 뒤 지워 주세요: ${others.join(', ')}`);
  process.exit(1);
}

const text = readFileSync('.env.example', 'utf8');
const example = parseEnv(text);
const old = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
const have = parseEnv(old);
const added = [...text.matchAll(/^(\w+)=/gm)].map((match) => match[1]).filter((name) => !(name in have));
if (added.length > 0) {
  const lines = added.map((name) => `${name}=${process.env[name] || example[name] || randomBytes(24).toString('hex')}\n`);
  appendFileSync('.env', (old && !old.endsWith('\n') ? '\n' : '') + lines.join(''), { mode: 0o600 });
}
console.log(added.length > 0 ? `.env에 더했습니다: ${added.join(', ')}` : '.env에 빠진 이름이 없습니다.');

chmodSync('.githooks/pre-commit', 0o755); // git은 실행할 수 없는 hook을 조용히 건너뜁니다
execFileSync('git', ['config', 'core.hooksPath', '.githooks']);
console.log('commit 검사를 켰습니다.');
