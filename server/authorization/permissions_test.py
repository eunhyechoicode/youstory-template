import re

from server.authorization.permissions import ROLE_PERMISSIONS, Permission, Role


def test_every_role_has_its_permissions() -> None:
    assert set(ROLE_PERMISSIONS) == set(Role)


def test_every_permission_belongs_to_a_role_and_to_one_role_only() -> None:
    given = [permission for permissions in ROLE_PERMISSIONS.values() for permission in permissions]
    assert sorted(given) == sorted(Permission)


def test_a_name_of_a_permission_is_thing_action_with_own_for_what_is_only_for_the_owner() -> None:
    for permission in Permission:
        assert re.fullmatch(r"[a-z]+:[a-z_]+(:own)?", permission)


def test_the_operator_alone_hides_a_series() -> None:
    assert [role for role in Role if Permission.SERIES_HIDE in ROLE_PERMISSIONS[role]] == [Role.OPERATOR]
