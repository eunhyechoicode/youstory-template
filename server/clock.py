# 지금 시각의 source of truth. datetime.now()는 이 파일만 부릅니다.
# 7일 규칙을 시험할 때 시각을 바꿀 수 있어야 하기 때문입니다. 규칙과 SQL은 시각을 받아서 씁니다.
from datetime import UTC, datetime


class _TestTime:
    value: datetime | None = None


def now() -> datetime:
    return _TestTime.value or datetime.now(UTC)


def set_now_for_test(time: datetime | None) -> None:
    """TEST_MODE=1일 때 POST /api/v1/test/clock만 부릅니다. None을 주면 진짜 시각으로 돌아갑니다."""
    _TestTime.value = time
