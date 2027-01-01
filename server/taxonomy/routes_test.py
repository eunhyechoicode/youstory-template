from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from server.api_model import Page
from server.app import API_V1
from server.taxonomy import add_first_genres
from server.taxonomy.schemas import TopGenrePublic


def test_the_list_of_genres_answers_the_tree_in_its_shape(client: TestClient, session: Session) -> None:
    add_first_genres(session)
    response = client.get(f"{API_V1}/genres")
    assert response.status_code == 200
    assert response.json()["nextCursor"] is None
    page = Page[TopGenrePublic].model_validate(response.json())
    assert [top.name for top in page.items] == ["SF·판타지", "드라마", "스릴러", "액션", "코미디"]
    comedy = next(top for top in page.items if top.name == "코미디")
    assert [child.name for child in comedy.children] == ["시트콤", "패러디"]
