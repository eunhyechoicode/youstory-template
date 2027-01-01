# 로그인 코드와 토큰을 만들고 확인합니다. 구글이 하는 검사를 그대로 합니다.
import time
from base64 import urlsafe_b64encode
from collections.abc import Mapping
from dataclasses import dataclass
from hashlib import sha256
from secrets import token_urlsafe

from joserfc import jwt
from joserfc.jwk import RSAKey

from fake_google.accounts import Profile, profile_of
from fake_google.config import Settings
from fake_google.oauth_error import OAuthError

CODE_LIFETIME_SECONDS = 60
TOKEN_LIFETIME_SECONDS = 3600
KEY_ID = "fake-google-key"
SCOPES = ["openid", "email", "profile"]


@dataclass
class Grant:
    email: str
    redirect_uri: str | None
    nonce: str | None
    challenge: str | None
    expires_at: float


def challenge_of(verifier: str) -> str:
    return urlsafe_b64encode(sha256(verifier.encode()).digest()).rstrip(b"=").decode()


class Tokens:
    """켜져 있는 동안 내준 코드와 토큰을 기억합니다.

    가짜 구글의 시각은 진짜 시각이고, 앱의 테스트용 시계(server/clock.py)와 상관없습니다.
    """

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        # 열쇠는 켤 때마다 새로 만듭니다. 저장소에 열쇠 파일을 두지 않기 위해서입니다.
        self._key = RSAKey.generate_key(2048, parameters={"kid": KEY_ID, "use": "sig", "alg": "RS256"})
        self._grants: dict[str, Grant] = {}
        self._profiles: dict[str, tuple[Profile, float]] = {}

    def public_keys(self) -> dict[str, list[dict[str, object]]]:
        return {"keys": [dict(self._key.as_dict(private=False))]}

    def issue_code(self, email: str, form: Mapping[str, str]) -> str:
        """계정을 고른 사람에게 한 번만 쓸 수 있는 코드를 줍니다."""
        code = f"4/{token_urlsafe(24)}"
        self._grants[code] = Grant(
            email=email,
            redirect_uri=form.get("redirect_uri"),
            nonce=form.get("nonce"),
            challenge=form.get("code_challenge"),
            expires_at=time.time() + CODE_LIFETIME_SECONDS,
        )
        return code

    def exchange(self, form: Mapping[str, str], client: tuple[str | None, str | None]) -> dict[str, str | int]:
        """코드를 토큰으로 바꿉니다. 코드는 맞든 틀리든 한 번 쓰면 없어집니다."""
        if client != (self._settings.oidc_client_id, self._settings.oidc_client_secret):
            raise OAuthError("invalid_client", "The client id or secret is wrong", 401)
        if form.get("grant_type") != "authorization_code":
            raise OAuthError("unsupported_grant_type", "grant_type must be authorization_code")
        grant = self._grants.pop(form.get("code", ""), None)
        if grant is None or not self._is_valid(grant, form):
            raise OAuthError("invalid_grant", "The code is wrong, used or expired")
        profile = profile_of(grant.email)
        access_token = f"ya29.{token_urlsafe(24)}"
        self._profiles[access_token] = (profile, time.time() + TOKEN_LIFETIME_SECONDS)
        return {
            "access_token": access_token,
            "expires_in": TOKEN_LIFETIME_SECONDS,
            "scope": " ".join(SCOPES),
            "token_type": "Bearer",
            "id_token": self._sign(profile, grant.nonce),
        }

    def profile_for(self, access_token: str) -> Profile:
        profile, expires_at = self._profiles.get(access_token, ({}, 0.0))
        if expires_at < time.time():
            raise OAuthError("invalid_token", "The access token is wrong or expired", 401)
        return profile

    def _is_valid(self, grant: Grant, form: Mapping[str, str]) -> bool:
        if grant.expires_at <= time.time() or grant.redirect_uri != form.get("redirect_uri"):
            return False
        return not grant.challenge or challenge_of(form.get("code_verifier", "")) == grant.challenge

    def _sign(self, profile: Profile, nonce: str | None) -> str:
        issued_at = int(time.time())
        client_id = self._settings.oidc_client_id
        claims: dict[str, object] = {"iss": self._settings.oidc_issuer, "azp": client_id, "aud": client_id, **profile}
        if nonce:
            claims["nonce"] = nonce
        claims |= {"iat": issued_at, "exp": issued_at + TOKEN_LIFETIME_SECONDS}
        return jwt.encode({"alg": "RS256", "kid": KEY_ID, "typ": "JWT"}, claims, self._key)
