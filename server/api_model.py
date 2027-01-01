# 주소가 주고받는 모양의 바탕. 요청과 대답의 모양은 모두 ApiModel을 이어받습니다.
# 그래서 JSON은 어디서나 camelCase이고, 목록은 어디서나 같은 모양입니다.
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class ApiModel(BaseModel):
    """Python에서는 snake_case(next_cursor)로 쓰고, JSON으로는 camelCase(nextCursor)로 나갑니다."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


class Page[Item](ApiModel):
    """목록의 대답. 다음 쪽이 없으면 next_cursor는 None입니다."""

    items: list[Item]
    next_cursor: str | None
