# rulesets: main을 지키는 저장소 설정

GitHub의 저장소 설정은 파일에 적는다고 저절로 적용되지 않습니다. 그래서 설정을 이 파일로 남겨 두고, 저장소의 주인이 명령 한 줄로 적용합니다.

[`protect-main.json`](protect-main.json)이 하는 일:

| 규칙 | 뜻 |
|---|---|
| `deletion` | `main`을 지울 수 없음 |
| `non_fast_forward` | `main`에 force push를 할 수 없음 |
| `pull_request` | `main`은 PR로만 바뀜. 승인은 0명(개발팀이 스스로 리뷰하고 merge함) |
| `required_status_checks` | CI의 `check`가 통과해야 merge됨 |

## 새 저장소에 적용하기

저장소의 주인이 자기 컴퓨터에서 실행합니다. `OWNER/REPO`를 저장소의 이름으로 바꿉니다.

```bash
gh api repos/OWNER/REPO/rulesets --input .github/rulesets/protect-main.json
```

CI가 한 번 돌아서 `check`라는 검사가 생긴 뒤에 적용합니다.

## 왜 workflow에서 적용하지 않나

workflow가 받는 `GITHUB_TOKEN`은 저장소 설정을 바꿀 수 없습니다. 바꿀 수 있는 열쇠를 secret으로 넣으면, workflow를 고치는 사람이 보호를 스스로 풀 수 있게 됩니다. 그래서 주인이 손으로 적용합니다.

설정을 화면에서 바꿨으면 이 파일도 같이 고칩니다: Settings, Rules, Rulesets에서 Export ruleset.
