# 역할과 권한의 source of truth. 이름은 이 파일에만 적고, 다른 곳은 여기서 가져다 씁니다.
from enum import StrEnum


class Permission(StrEnum):
    """할 수 있는 일 하나. 자기 것에만 되는 일은 `:own`으로 끝납니다."""

    SERIES_VIEW = "series:view"
    SERIES_VIEW_OWN = "series:view:own"
    SERIES_VIEW_HIDDEN = "series:view_hidden"
    SERIES_CREATE = "series:create"
    SERIES_EDIT_OWN = "series:edit:own"
    SERIES_HIDE = "series:hide"
    GAME_PLAY = "game:play"
    GENRE_MANAGE = "genre:manage"
    HOME_ARRANGE = "home:arrange"
    LOG_READ = "log:read"


class Role(StrEnum):
    """권한을 담은 묶음. 한 사람이 여러 개를 가질 수 있습니다."""

    GUEST = "guest"
    MEMBER = "member"
    OPERATOR = "operator"


# 역할마다 담긴 권한. Role을 늘리고 여기에 빠뜨리면 permissions_test.py가 실패합니다.
ROLE_PERMISSIONS: dict[Role, frozenset[Permission]] = {
    Role.GUEST: frozenset({Permission.SERIES_VIEW, Permission.GAME_PLAY}),
    Role.MEMBER: frozenset({Permission.SERIES_CREATE, Permission.SERIES_VIEW_OWN, Permission.SERIES_EDIT_OWN}),
    Role.OPERATOR: frozenset(
        {
            Permission.SERIES_VIEW_HIDDEN,
            Permission.SERIES_HIDE,
            Permission.GENRE_MANAGE,
            Permission.HOME_ARRANGE,
            Permission.LOG_READ,
        }
    ),
}
