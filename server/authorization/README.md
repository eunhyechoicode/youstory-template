# authorization: 무엇을 해도 되나?

누구인지 알고 난 다음에, 하려는 일이 허락된 것인지 정합니다. 세 낱말만 알면 됩니다.

| 낱말 | 뜻 | 예 |
|---|---|---|
| permission (권한) | 할 수 있는 일 하나 | `series:hide` |
| role (역할) | permission을 담은 묶음 | 운영자 |
| user (사람) | role을 하나 이상 가짐 | 미나 = 회원 |

```
사람 → 역할 → 권한
```

사람에게 권한을 바로 주지 않습니다. 이 방식을 RBAC(role-based access control)이라고 합니다.

**역할과 권한의 source of truth는 [`permissions.py`](permissions.py) 하나입니다.** 아래 표는 설명이고, 다르면 파일이 맞습니다.

## permission: enum `Permission`

이름은 `대상:행동`입니다. 자기 것에만 되는 일은 끝에 `:own`을 붙입니다.

| permission | 할 수 있는 일 |
|---|---|
| `series:view` | 공개 작품 보기 |
| `game:play` | 게임하기 |
| `series:create` | 작품 만들기 |
| `series:view:own` | 자기 작품을 비공개나 숨김이어도 보기 |
| `series:edit:own` | 자기 작품을 고치기, 공개하기, 지우기 |
| `series:view_hidden` | 숨긴 작품 보기 |
| `series:hide` | 작품 숨기기와 되돌리기 |
| `genre:manage` | 장르 고치기 |
| `home:arrange` | 홈의 줄 순서 바꾸기 |
| `log:read` | 활동 기록 보기 |

## role: enum `Role`

| role | 누가 갖나 | 담긴 permission |
|---|---|---|
| `guest` 손님 | 모두 | `series:view` `game:play` |
| `member` 회원 | 로그인한 사람 | `series:create` `series:view:own` `series:edit:own` |
| `operator` 운영자 | `ADMIN_EMAILS`에 적힌 사람 | `series:view_hidden` `series:hide` `genre:manage` `home:arrange` `log:read` |

`operator`는 로그인할 때마다 `ADMIN_EMAILS`에 맞춰 주거나 거둡니다.

역할은 겹쳐서 가집니다. 운영자는 손님 + 회원 + 운영자입니다. 가진 역할의 권한을 모두 더한 것이 그 사람의 권한이고, 어디에도 없는 일은 안 됩니다.

## 확인하는 법: `rules.py`

`can(사람, permission, 대상)` 함수 하나가 답합니다. `:own`이면 대상을 만든 사람인지도 봅니다.

**역할 이름을 묻지 않고 권한을 묻습니다.**

```python
if user.role == "operator":  # 쓰지 않음: 역할이 늘 때마다 모두 고쳐야 함
if can(user, "series:hide", series):  # 쓰지 않음: 글자로 쓰면 타입 검사와 규칙 테스트가 실패함
if can(user, Permission.SERIES_HIDE, series):  # 이렇게 씀
```

주소에서는 `Depends(require_permission(Permission.SERIES_HIDE))`로 받습니다. 대상을 봐야 아는 `:own` 권한은 규칙에서 `can`으로 확인합니다.

## 늘리는 법

- **역할을 늘릴 때:** `permissions.py`의 `Role`에 이름을 더하고, `ROLE_PERMISSIONS`에 담을 권한을 적습니다. 예를 들어 작품만 살피는 심사자는 `Role.REVIEWER: frozenset({Permission.SERIES_VIEW_HIDDEN, Permission.SERIES_HIDE})`입니다. 빠뜨리면 `permissions_test.py`가 알려 줍니다. 다른 규칙과 화면의 코드는 고치지 않습니다.
- **권한을 늘릴 때:** 같은 파일의 `Permission`에 이름을 더하고, 줄 역할에 넣고, 그 일을 하는 곳에서 `can`을 부릅니다.

## 저장하는 것

누가 어떤 역할인지만 `user_roles`(사람, 역할) 표에 저장합니다. `guest`와 `member`는 누구나 저절로 갖기 때문에 저장하지 않습니다.

## 예

- 준이 미나의 공개 작품을 고치려 하면 403입니다. `series:edit:own`은 있지만 자기 작품이 아닙니다.
- 준이 미나의 *비공개* 작품을 열면 404입니다. 403이라고 하면 작품이 있다는 것을 알려 주게 됩니다.
- 운영자도 남의 작품을 고칠 수 없습니다. 그런 permission을 담은 역할이 없기 때문입니다.

**design pattern:** Null Object. 로그인하지 않은 사람도 `guest` 역할을 가진 사람으로 다룹니다. [`PATTERNS.md`](../PATTERNS.md)
