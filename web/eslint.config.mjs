import reactHooks from 'eslint-plugin-react-hooks'
import typescript from 'typescript-eslint'

// AGENTS.md의 "코드는 문장처럼 읽힌다"를 숫자로 정한 것입니다. 느슨하게 바꾸지 않습니다.
const readable = {
  files: ['**/*.{ts,tsx,mjs}'],
  rules: {
    complexity: ['error', 10],
    'max-depth': ['error', 3],
    'max-params': ['error', 4],
    'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
    'no-else-return': ['error', { allowElseIf: false }],
    'no-nested-ternary': 'error',
    'no-param-reassign': 'error',
    'prefer-const': 'error',
    eqeqeq: 'error',
    '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
    '@typescript-eslint/no-non-null-assertion': 'error',
  },
}

const config = [
  ...typescript.configs.recommended,
  reactHooks.configs.flat.recommended,
  readable,
  { ignores: ['dist/', 'src/components/ui/', 'src/api/'] },
]

export default config
