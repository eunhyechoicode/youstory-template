# 서버의 모든 주소가 모이는 FastAPI 앱 하나. 켜는 법: make dev
from fastapi import FastAPI
from fastapi.routing import APIRoute

from server import taxonomy
from server.errors import ErrorAnswer
from server.middleware.error_answer import add_error_answers
from server.middleware.request_id import add_request_id
from server.start import start

# 모든 API 주소의 앞부분. 버전이 바뀌면 여기만 바꿉니다.
API_V1 = "/api/v1"


def name_of(route: APIRoute) -> str:
    """주소의 이름은 그 함수의 이름입니다. 화면은 같은 이름의 함수로 부릅니다: list_genres는 listGenres()"""
    return route.name


def create_app() -> FastAPI:
    app = FastAPI(
        title="YouStory",
        version="1.0.0",
        lifespan=start,
        generate_unique_id_function=name_of,
        # 모든 주소의 오류는 같은 모양이므로, openapi.json에도 한 번에 적습니다.
        responses={"default": {"model": ErrorAnswer}},
    )
    # 모든 요청이 차례로 지나는 길. 새 단계는 여기에 순서대로 더합니다.
    app.middleware("http")(add_request_id)
    add_error_answers(app)
    # 개념 폴더마다 자기 주소를 내놓습니다. 새 폴더는 여기에 한 줄을 더합니다.
    app.include_router(taxonomy.router, prefix=API_V1)
    return app


app = create_app()
