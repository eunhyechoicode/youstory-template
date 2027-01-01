# design pattern: 어디에 무엇을 썼나?

pattern은 자주 만나는 문제를 푸는 이름 있는 방법입니다. **그 문제가 있는 곳에만** 씁니다.

| pattern | 푸는 문제 | 쓰는 곳 |
|---|---|---|
| Singleton | 하나만 있어야 한다 | `config.py`, `db/engine.py`, `clock.py` |
| Factory | 만드는 방법을 한곳에 모은다 | `games/create_game.py` |
| Adapter | 모양이 다른 것을 우리가 쓰는 모양으로 바꾼다 | `catalog/video_storage.py`, `web/`의 게임 칸 |
| Registry | 만들어 둔 것을 이름으로 찾는다 | `games/registry.py` |
| State | 지금 단계에 따라 할 수 있는 일이 다르다 | `web/`의 재생 화면, `games/`의 놀이 번호 |
| Strategy | 같은 일을 하는 방법을 바꿔 끼운다 | `badges/`, `placement/`, `ranking/` |
| Repository | 규칙이 SQL을 몰라야 한다 | 폴더마다 `repository.py` |
| Unit of Work | 여러 저장이 함께 되거나 함께 안 되어야 한다 | `db/unit_of_work.py` |
| Null Object | "없음"을 따로 다루지 않는다 | `authorization/`의 손님 |
| Dependency Injection | 필요한 것을 직접 만들지 않고 받는다 | FastAPI의 `Depends`, 폴더마다 `routes.py` |
| Chain of Responsibility | 요청이 여러 단계를 차례로 지난다 | `middleware/` |

## Singleton: 하나만

데이터베이스 연결 묶음(engine)이 여러 개면 연결이 모자라게 됩니다. 그래서 `get_engine()`은 언제나 같은 것을 돌려줍니다. 설정도 `get_settings()`가 시작할 때 한 번만 읽습니다. 둘 다 `@lru_cache`로 만듭니다: 처음 부를 때 만들고, 다음부터는 만들어 둔 것을 돌려줍니다.

지금 시각(`clock.py`의 `clock`)도 하나입니다. `Clock` class를 한 번만 만들어 두고 모두가 `clock.now()`를 부릅니다. 테스트가 시각을 바꾸면 서버 전체가 같은 시각을 봐야 합니다.

**이 세 곳에만** 씁니다. 어디서나 바꿀 수 있는 것이 늘어나면 테스트끼리 서로 영향을 주기 때문입니다.

## Factory: 만드는 곳을 한곳에

`create_game(폴더)`가 `game.json`을 읽고 검사해서, 어느 게임이든 똑같은 모양의 `Game`을 만듭니다. 나머지 코드는 게임이 어떻게 만들어졌는지 모릅니다.

`if id == "runner"`처럼 이름으로 나누지 않습니다. 그러면 게임을 더할 때마다 Factory를 고쳐야 합니다.

## Adapter: 모양 바꾸기

- **영상 저장소:** 우리 코드는 `save`, `open`, `remove`만 부릅니다. 지금은 `LocalVideoStorage`가 이것을 디스크의 파일로 바꿉니다. 나중에 클라우드에 저장하려면 Adapter를 하나 더 만듭니다.
- **게임 칸:** 게임은 `postMessage`로 말합니다. `web/`의 Adapter가 이것을 `onReady`, `onResult(outcome, score)`로 바꿉니다. 재생 화면은 메시지의 모양을 모릅니다.

## Registry: 이름으로 찾기

서버가 시작할 때 Factory가 만든 게임을 한 번 모아 둡니다. 그 뒤로는 `games.get("pairs")`로 찾고 `games.list()`로 목록을 봅니다. 요청마다 폴더를 다시 읽지 않습니다. Factory는 **만들고**, Registry는 **찾습니다**.

## State: 지금 어느 단계인가

회차를 보는 동안의 단계와, 다음으로 가는 길을 표 하나에 적습니다.

| 지금 | 일어난 일 | 다음 |
|---|---|---|
| 첫 영상 | 영상이 끝남, 게임 있음 | 게임 |
| 첫 영상 | 영상이 끝남, 게임 없음 | 끝 |
| 게임 | 결과가 옴, 건너뜀 | 결과의 영상 |
| 게임 | 다시 시도 | 게임 (새 놀이 번호) |
| 결과의 영상 | 영상이 끝남 | 끝 |

표에 없는 일은 무시합니다. 그래서 게임의 결과가 두 번 와도 영상이 두 번 바뀌지 않습니다.

서버의 놀이 번호도 단계가 있습니다: `열림 → 결과 받음`, `열림 → 건너뜀`, `열림 → 시간 지남`. 열림일 때만 결과를 받습니다. 두 요청이 동시에 와도 하나만 받도록, 데이터베이스가 "아직 열림이면 바꿔라"를 한 번에 합니다.

## Strategy: 방법 바꿔 끼우기

- **배지:** 신작, 인기, 게임은 모두 "이 작품에 붙나?"라는 같은 질문에 다른 방법으로 답합니다. 배지를 더하면 규칙을 하나 더 만들어 목록에 넣습니다.
- **홈의 줄:** 인기, 새 작품, 게임, 장르 줄은 모두 "어떤 작품을 어떤 순서로?"에 다른 방법으로 답합니다.

- **랭킹:** "조회 기록으로 어떻게 순서를 매기나?"에 답합니다. 지금 방법은 `views_in_last_7_days` 하나입니다. 방법을 바꿔도 배지와 홈은 그대로여야 하고, 테스트에서 가짜 방법으로 바꿔 끼워 확인합니다.

## Repository: SQL 숨기기

규칙은 `count_views(시각)`을 부를 뿐 데이터베이스를 모릅니다. 데이터베이스를 읽고 쓰는 코드(SQLAlchemy)는 `repository.py`에만 있습니다. 그래서 규칙은 데이터베이스 없이 테스트합니다.

## Unit of Work: 함께 저장하기

```python
with unit_of_work(session):
    SeriesRepository(session).hide(series_id, reason)
    ActivityRepository(session).add(Activity.SERIES_HIDE, series_id)
```

repository는 받은 `session`으로 만듭니다. 그래서 같은 코드가 요청 안에서도, 테스트에서도 그대로 돌아갑니다. 실제 예는 [`taxonomy/first_genres.py`](taxonomy/first_genres.py)입니다.

`with` 안의 일이 하나라도 실패하면 모두 없던 일이 됩니다. 그래서 작품은 숨겼는데 기록이 없는 일은 생기지 않습니다. 여기서는 데이터베이스의 transaction 하나로 만든 가장 간단한 모양입니다.

## Null Object: 손님도 사람

로그인하지 않은 사람을 `null`로 두지 않고, `guest` 역할을 가진 `GUEST`로 둡니다. 그래서 `can(user, Permission.GAME_PLAY)`는 누구에게나 똑같이 부릅니다. `if user is None`을 여기저기 쓰지 않아도 됩니다.

권한이 없을 때 대답만 다릅니다. 손님이면 401(로그인하세요), 회원이면 403(안 됩니다)입니다.

## Chain of Responsibility: 차례로 지나기

```
요청 → 요청 번호 → 추적 → 같은 사이트 확인 → 로그인 확인 → 규칙
```

FastAPI의 middleware로 만듭니다. 단계마다 다음으로 넘기거나, 거기서 멈추고 대답합니다. 단계는 앞뒤에 무엇이 있는지 모릅니다.

## Dependency Injection: 필요한 것을 받아 쓰기

주소는 필요한 것을 `Depends`로 적기만 하고, FastAPI가 준비해서 넣어 줍니다.

```python
@router.post("/{series_id}/hide", status_code=204)
def hide_series(
    series_id: UUID,
    user: Annotated[User, Depends(require_permission(Permission.SERIES_HIDE))],
    series: Annotated[SeriesRepository, Depends()],
) -> None: ...
```

`Depends()`처럼 비워 두면 타입(`SeriesRepository`)을 그대로 만들어 줍니다. repository는 `session`을 받고, `session`은 다시 `Depends(get_session)`으로 받습니다. 이렇게 필요한 것이 줄줄이 이어집니다.

실제 예는 [`taxonomy/routes.py`](taxonomy/routes.py)입니다.

직접 만들지 않고 받기 때문에, 테스트에서 바꾸기 쉽습니다. 테스트는 `get_session` 하나만 테스트용 데이터베이스로 바꿉니다(`conftest.py`).

## 쓰지 않은 곳과 이유

| 곳 | 이유 |
|---|---|
| middleware에서 권한 확인 | "자기 작품인가?"는 작품을 읽은 다음에야 압니다. 그래서 규칙에서 `can()`을 부릅니다. |
| 활동 기록에 Observer | 한 일과 기록은 함께 저장되거나 함께 실패해야 합니다. 나중에 따로 알리면 기록이 빠질 수 있습니다. 그래서 Unit of Work를 씁니다. |
| 장르 나무에 Composite | 두 층뿐이라 부모 번호 하나면 됩니다. |
