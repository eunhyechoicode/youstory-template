# server

FastAPI로 만든 서버입니다. 폴더 이름이 곧 개념입니다. 궁금한 개념의 폴더를 열고 `README.md`, `rules.py` 순서로 읽으면 됩니다.

| 읽는 순서 | 폴더 | 답하는 질문 |
|---|---|---|
| 1 | [`authentication/`](authentication/README.md) | 누구인가? |
| 2 | [`authorization/`](authorization/README.md) | 무엇을 해도 되나? |
| 3 | [`accounting/`](accounting/README.md) | 무엇을 했나? |
| 4 | [`taxonomy/`](taxonomy/README.md) | 어느 장르인가? |
| 5 | [`tags/`](tags/README.md) | 창작자는 뭐라고 부르나? |
| 6 | [`ranking/`](ranking/README.md) | 무엇이 인기 있나? |
| 7 | [`badges/`](badges/README.md) | 어떤 표시를 붙이나? |
| 8 | [`placement/`](placement/README.md) | 홈의 어디에 놓나? |

개념을 받쳐 주는 폴더: [`catalog/`](catalog/README.md)(시리즈와 회차), [`games/`](games/README.md)(영상 사이의 게임과 결과에 따른 다음 영상), [`middleware/`](middleware/README.md)(모든 요청이 지나는 길), [`db/`](db/README.md)(PostgreSQL 연결, 표의 모양, migration).

## 한 가지는 한곳에

| 무엇 | 어디 |
|---|---|
| 설정과 secrets | [`config.py`](config.py). 여기서만 읽습니다 |
| 규칙에 나오는 숫자 | [`policy.py`](policy.py) |
| 지금 시각 | [`clock.py`](clock.py): `clock.now()` |
| 오류의 종류와 오류 대답의 모양 | [`errors.py`](errors.py) |
| 역할과 권한 | [`authorization/permissions.py`](authorization/permissions.py) |
| 대답의 공통 모양 (camelCase, 목록) | [`api_model.py`](api_model.py) |

## 본보기: `taxonomy/`

주소에서 데이터베이스까지 한 개념을 끝까지 만든 폴더입니다. 다른 폴더도 똑같이 만듭니다.

```
GET /api/v1/genres
  → app.py (모든 주소가 모이는 곳)  → middleware/request_id.py
  → taxonomy/routes.py (주소)       → taxonomy/repository.py (데이터베이스)
  → taxonomy/rules.py (규칙)        → 대답 (taxonomy/schemas.py의 모양)
```

주소 하나는 이렇게 생겼습니다. 필요한 것을 `Depends`로 적고, 대답할 값을 돌려줍니다.

```python
@router.get("", summary="큰 장르와 그 아래의 세부 장르")
def list_genres(genres: Annotated[GenreRepository, Depends()]) -> Page[TopGenrePublic]:
    return Page(items=to_genre_tree(genres.find_all()), next_cursor=None)
```

| 파일 | 하는 일 |
|---|---|
| [`app.py`](app.py) | FastAPI 앱 하나. middleware의 순서와 폴더마다의 주소를 여기서 더함 |
| [`start.py`](start.py) | 서버가 시작할 때 한 번 하는 일 (표 만들기, 처음 장르) |
| [`__main__.py`](__main__.py) | `python -m server`로 서버를 켬 |
| `openapi.json` | `make openapi`가 만든 주소의 목록. 화면이 부르는 함수가 여기서 만들어짐 |

## 폴더 안의 파일

| 파일 | 하는 일 |
|---|---|
| `README.md` | 개념, 규칙, 예. 코드를 몰라도 읽을 수 있게 |
| `rules.py` | 규칙만. 데이터베이스와 HTTP를 모름 |
| `schemas.py` | 요청과 대답의 모양 (Pydantic). 대답의 이름은 `Public`으로 끝남: 표 `Genre`, 대답 `GenrePublic` |
| `repository.py` | SQLAlchemy로 데이터베이스를 읽고 쓰는 곳. 여기뿐 |
| `routes.py` | 주소를 받아 rules와 repository를 부름 |
| `__init__.py` | 다른 폴더에 내놓는 것 |
| `rules_test.py` 등 | 테스트는 코드 옆에 같은 이름으로 |

필요 없는 파일은 만들지 않습니다. 다른 폴더의 것을 쓸 때는 그 폴더의 `__init__.py`가 내놓은 것만 씁니다.

어느 곳에 어떤 design pattern을 썼는지는 [`PATTERNS.md`](PATTERNS.md)에 있습니다.

## 이어지는 순서

```
accounting (조회) → ranking (순위) → badges (인기) → placement (홈의 줄)
taxonomy (장르) ─────────────────────────────────→ placement (장르 줄)
```

화살표의 반대쪽으로는 가져다 쓰지 않습니다. 예를 들어 ranking은 badges를 모릅니다.
