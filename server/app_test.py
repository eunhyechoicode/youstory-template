import json
import re
from pathlib import Path
from typing import Annotated

from fastapi import Body
from fastapi.testclient import TestClient
from pydantic import Field

from server.api_model import ApiModel
from server.app import API_V1, create_app
from server.errors import AppError, ErrorCode


class NoteInput(ApiModel):
    series_title: str = Field(min_length=1, max_length=5)


def client_with_examples() -> TestClient:
    """오류를 내는 주소 세 개를 더한 앱. 진짜 앱에는 이런 주소가 없습니다."""
    app = create_app()

    @app.post(f"{API_V1}/notes")
    def create_note(note: Annotated[NoteInput, Body()]) -> NoteInput:
        return note

    @app.get(f"{API_V1}/refused")
    def refuse() -> None:
        raise AppError(ErrorCode.NOT_ALLOWED, "운영자만 할 수 있습니다.")

    @app.get(f"{API_V1}/broken")
    def break_down() -> None:
        raise RuntimeError("password=hush")

    return TestClient(app, raise_server_exceptions=False)


def test_every_answer_carries_a_request_id_and_an_unknown_address_answers_in_the_shape_of_an_error() -> None:
    response = client_with_examples().get(f"{API_V1}/nothing")
    request_id = response.headers["X-Request-Id"]
    assert response.status_code == 404
    assert re.fullmatch(r"[0-9a-f-]{36}", request_id)
    assert response.json() == {
        "error": {"code": "not_found", "message": "없는 주소입니다.", "requestId": request_id, "fields": {}}
    }


def test_a_method_that_an_address_does_not_take_answers_405_and_not_404() -> None:
    response = client_with_examples().post(f"{API_V1}/genres")
    assert response.status_code == 405
    assert response.json()["error"]["code"] == "method_not_allowed"


def test_json_is_in_camel_case_in_both_directions() -> None:
    response = client_with_examples().post(f"{API_V1}/notes", json={"seriesTitle": "피자"})
    assert response.json() == {"seriesTitle": "피자"}


def test_a_wrong_input_names_the_field_and_why() -> None:
    response = client_with_examples().post(f"{API_V1}/notes", json={"seriesTitle": "너무 긴 제목입니다"})
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_input"
    assert response.json()["error"]["fields"] == {"seriesTitle": "너무 깁니다."}


def test_a_known_error_says_what_is_wrong() -> None:
    response = client_with_examples().get(f"{API_V1}/refused")
    assert response.status_code == 403
    assert response.json()["error"]["message"] == "운영자만 할 수 있습니다."


def test_an_unknown_error_gives_away_nothing_and_still_carries_the_request_id() -> None:
    response = client_with_examples().get(f"{API_V1}/broken")
    assert response.status_code == 500
    assert "hush" not in response.text
    assert response.json()["error"]["requestId"] == response.headers["X-Request-Id"]


def test_openapi_json_is_what_make_openapi_writes_now() -> None:
    written = json.loads(Path("server/openapi.json").read_text())
    assert written == create_app().openapi(), "Run make openapi."
