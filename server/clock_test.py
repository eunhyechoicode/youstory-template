from collections.abc import Iterator
from datetime import UTC, datetime

import pytest

from server.clock import now, set_now_for_test


@pytest.fixture(autouse=True)
def real_time_again() -> Iterator[None]:
    yield
    set_now_for_test(None)


def test_a_test_can_move_the_time_and_go_back_to_the_real_one() -> None:
    set_now_for_test(datetime.fromisoformat("2027-01-08T00:00:00+09:00"))
    assert now().astimezone(UTC).isoformat() == "2027-01-07T15:00:00+00:00"
    set_now_for_test(None)
    assert abs((now() - datetime.now(UTC)).total_seconds()) < 1
