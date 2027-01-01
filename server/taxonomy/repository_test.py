from collections.abc import Iterator
from datetime import UTC, datetime

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from server.clock import set_now_for_test
from server.db.models import Genre
from server.db.unit_of_work import unit_of_work
from server.taxonomy import add_first_genres
from server.taxonomy.repository import GenreRepository


@pytest.fixture(autouse=True)
def real_time_again() -> Iterator[None]:
    yield
    set_now_for_test(None)


def test_an_empty_database_gets_the_first_genres_once_and_not_again(session: Session) -> None:
    repository = GenreRepository(session)
    assert repository.is_empty()
    add_first_genres(session)
    add_first_genres(session)
    genres = repository.find_all()
    assert len([genre for genre in genres if genre.parent_id is None]) == 5
    assert len(genres) == 15


def test_created_at_comes_from_the_clock_not_from_the_database(session: Session) -> None:
    set_now_for_test(datetime.fromisoformat("2027-01-08T00:00:00+09:00"))
    GenreRepository(session).add_top_with_children("다큐멘터리", ["자연"])
    made = session.scalars(select(Genre).where(Genre.name == "자연")).one()
    assert made.created_at.astimezone(UTC).isoformat() == "2027-01-07T15:00:00+00:00"


def test_the_database_refuses_the_same_name_under_the_same_parent(session: Session) -> None:
    repository = GenreRepository(session)
    repository.add_top_with_children("코미디", [])
    with pytest.raises(IntegrityError):
        repository.add_top_with_children("코미디", [])


def test_a_unit_of_work_that_fails_leaves_nothing_behind(session: Session) -> None:
    repository = GenreRepository(session)
    with pytest.raises(RuntimeError, match="stop"), unit_of_work(session):
        repository.add_top_with_children("뮤지컬", ["오페라"])
        raise RuntimeError("stop")
    assert "뮤지컬" not in [genre.name for genre in repository.find_all()]
