# 1단계: 요청마다 번호를 만들어 대답의 X-Request-Id에 넣습니다. 오류와 기록을 이 번호로 찾습니다.
from collections.abc import Awaitable, Callable
from uuid import uuid4

from fastapi import Request, Response

REQUEST_ID_HEADER = "X-Request-Id"


def request_id_of(request: Request) -> str:
    return str(request.state.request_id)


async def add_request_id(request: Request, call_next: Callable[[Request], Awaitable[Response]]) -> Response:
    request.state.request_id = str(uuid4())
    response = await call_next(request)
    response.headers[REQUEST_ID_HEADER] = request_id_of(request)
    return response
