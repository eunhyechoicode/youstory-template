# 서비스 규칙에 나오는 숫자의 source of truth. secret이 아니고 어디서 실행해도 같으므로 저장소에 둡니다.
# 시간은 timedelta로 적어서 단위가 값에 들어 있습니다. 나머지는 이름에 단위를 적습니다.
from datetime import timedelta

MB = 1024 * 1024

SESSION_LIFETIME = timedelta(days=7)
RANKING_WINDOW = timedelta(hours=168)
SCORES_TOP = 10  # 회차마다 보여 주는 게임 점수 순위
BADGE_NEW_FOR = timedelta(hours=168)
BADGE_POPULAR_TOP = 3
SERIES_PER_ROW = 10
TAGS_PER_SERIES = 5
TAG_MAX_LENGTH = 20
SERIES_TITLE_MAX_LENGTH = 80
SERIES_DESCRIPTION_MAX_LENGTH = 500
EPISODE_TITLE_MAX_LENGTH = 80
COVER_MAX_BYTES = 5 * MB
VIDEO_MAX_BYTES = 200 * MB
GAME_MIN_OUTCOMES = 2
GAME_MAX_OUTCOMES = 4
GAME_MAX_SCORE = 999
GAME_READY_WITHIN = timedelta(seconds=10)
GAME_PLAY_LIFETIME = timedelta(minutes=10)
ACTIVITY_LOG_PER_PAGE = 50
LIST_PER_PAGE = 50  # 장르 화면과 태그 화면
HIDING_REASON_MAX_LENGTH = 200
