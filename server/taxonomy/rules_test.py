from datetime import UTC, datetime
from uuid import UUID, uuid4

from server.db import models
from server.taxonomy.rules import FIRST_GENRES, to_genre_tree


def genre(name: str, parent_id: UUID | None = None) -> models.Genre:
    return models.Genre(id=uuid4(), name=name, parent_id=parent_id, created_at=datetime.now(UTC))


COMEDY = genre("코미디")
SITCOM = genre("시트콤", COMEDY.id)
DRAMA = genre("드라마")


def test_a_genre_under_another_one_is_shown_as_its_child() -> None:
    tree = to_genre_tree([COMEDY, SITCOM, DRAMA])
    assert [(top.name, [child.name for child in top.children]) for top in tree] == [
        ("코미디", ["시트콤"]),
        ("드라마", []),
    ]


def test_the_tree_keeps_the_order_it_was_given() -> None:
    assert [top.name for top in to_genre_tree([DRAMA, COMEDY])] == ["드라마", "코미디"]


def test_the_first_genres_are_five_each_with_two_kinds() -> None:
    assert len(FIRST_GENRES) == 5
    assert all(len(kinds) == 2 for kinds in FIRST_GENRES.values())
