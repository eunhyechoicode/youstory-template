# 앱이 하는 순서 그대로 로그인해 봅니다: 안내문 읽기, 계정 고르기, 코드를 토큰으로 바꾸기, 서명 확인하기.
from secrets import token_urlsafe
from urllib.parse import parse_qs, urlsplit

import pytest
from fastapi.testclient import TestClient
from joserfc import jwt
from joserfc.jwk import KeySet

from fake_google.app import create_fake_google
from fake_google.config import Settings
from fake_google.tokens import challenge_of

ISSUER = "http://localhost:9000"
REDIRECT_URI = "http://localhost:3000/auth/callback"


@pytest.fixture
def google(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    names = {"OIDC_ISSUER": ISSUER, "OIDC_CLIENT_ID": "id", "OIDC_CLIENT_SECRET": "secret"}
    for name, value in (names | {"OIDC_REDIRECT_URI": REDIRECT_URI}).items():
        monkeypatch.setenv(name, value)
    return TestClient(create_fake_google(Settings(_env_file=None)), base_url=ISSUER, follow_redirects=False)


class SignIn:
    """로그인 한 번. 계정을 고른 데까지 하고, 돌아온 주소와 그때 쓴 값을 가집니다."""

    def __init__(self, google: TestClient, account: str, redirect_uri: str = REDIRECT_URI) -> None:
        self.google = google
        self.verifier = token_urlsafe(32)
        self.nonce = token_urlsafe(16)
        self.state = token_urlsafe(16)
        query = {
            "client_id": "id",
            "response_type": "code",
            "redirect_uri": redirect_uri,
            "scope": "openid email profile",
            "state": self.state,
            "nonce": self.nonce,
            "code_challenge": challenge_of(self.verifier),
            "code_challenge_method": "S256",
        }
        self.shown = google.get("/authorize", params=query)
        self.location = google.post("/authorize", data=query | {"account": account}).headers.get("location")

    def back(self) -> dict[str, str]:
        assert self.location, "the fake Google sent nobody back"
        assert self.location.startswith(REDIRECT_URI)
        return {name: values[0] for name, values in parse_qs(urlsplit(self.location).query).items()}

    def exchange(self, verifier: str | None = None, secret: str = "secret") -> dict[str, str]:
        form = {
            "grant_type": "authorization_code",
            "code": self.back()["code"],
            "redirect_uri": REDIRECT_URI,
            "code_verifier": verifier or self.verifier,
        }
        answer: dict[str, str] = self.google.post("/token", data=form, auth=("id", secret)).json()
        return answer


def claims_of(google: TestClient, id_token: str) -> dict[str, object]:
    """앱처럼, 안내문에 적힌 곳에서 열쇠를 받아 서명을 확인합니다."""
    discovery = google.get("/.well-known/openid-configuration").json()
    keys = KeySet.import_key_set(google.get(discovery["jwks_uri"]).json())
    return dict(jwt.decode(id_token, keys).claims)


def test_a_person_signs_in_and_keeps_the_same_sub_the_next_time(google: TestClient) -> None:
    subjects = []
    for _ in range(2):
        sign_in = SignIn(google, "mina@example.com")
        assert sign_in.shown.status_code == 200
        assert sign_in.back()["state"] == sign_in.state
        tokens = sign_in.exchange()
        claims = claims_of(google, tokens["id_token"])
        assert claims["iss"] == ISSUER
        assert claims["nonce"] == sign_in.nonce
        assert claims["email_verified"] is True
        assert claims["name"] == "미나"
        subjects.append(claims["sub"])
        info = google.get("/userinfo", headers={"authorization": f"Bearer {tokens['access_token']}"}).json()
        assert info["email"] == "mina@example.com"
    assert subjects[0] == subjects[1]


def test_a_code_works_once(google: TestClient) -> None:
    sign_in = SignIn(google, "joon@example.com")
    assert "id_token" in sign_in.exchange()
    assert sign_in.exchange()["error"] == "invalid_grant"


def test_a_wrong_verifier_and_a_wrong_secret_are_refused(google: TestClient) -> None:
    assert SignIn(google, "joon@example.com").exchange(verifier=token_urlsafe(32))["error"] == "invalid_grant"
    assert SignIn(google, "joon@example.com").exchange(secret="wrong")["error"] == "invalid_client"


def test_cancel_goes_back_with_access_denied(google: TestClient) -> None:
    assert SignIn(google, "").back()["error"] == "access_denied"


def test_an_address_that_is_not_registered_is_never_sent_a_code(google: TestClient) -> None:
    sign_in = SignIn(google, "mina@example.com", redirect_uri='http://localhost:3000/"><script>')
    assert sign_in.shown.status_code == 400
    assert sign_in.location is None
    assert "<script>" not in sign_in.shown.text
