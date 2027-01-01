# 지금 시각의 source of truth. datetime.now()는 이 파일만 부릅니다.
# 7일 규칙을 시험할 때 시각을 바꿀 수 있어야 하기 때문입니다. 규칙과 SQL은 시각을 받아서 씁니다.
from datetime import UTC, datetime


class Clock:
    """시계. 평소에는 진짜 시각을, 테스트가 시각을 정해 두면 그 시각을 알려 줍니다."""

    def __init__(self) -> None:
        self._test_time: datetime | None = None

    def now(self) -> datetime:
        return self._test_time or datetime.now(UTC)

    def set_for_test(self, time: datetime | None) -> None:
        """TEST_MODE=1일 때 POST /api/v1/test/clock만 부릅니다. None을 주면 진짜 시각으로 돌아갑니다."""
        self._test_time = time


# Singleton: 서버 전체가 이 시계 하나를 봅니다. 쓰는 법: clock.now()
clock = Clock()
