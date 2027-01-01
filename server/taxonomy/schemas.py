# 장르의 주소가 대답하는 모양. openapi.json과 화면의 타입이 여기서 나옵니다.
# 표(db/models.py의 Genre)와 헷갈리지 않게, 밖으로 나가는 모양의 이름은 Public으로 끝납니다.
from uuid import UUID

from server.api_model import ApiModel


class GenrePublic(ApiModel):
    id: UUID
    name: str


class TopGenrePublic(GenrePublic):
    children: list[GenrePublic]
