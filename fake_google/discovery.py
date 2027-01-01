# 앱이 가장 먼저 읽는 안내문. 로그인, 토큰, 열쇠의 주소가 여기에 있어서 앱은 주소를 코드에 적지 않습니다.
from fake_google.tokens import SCOPES


def discovery_of(issuer: str) -> dict[str, str | list[str]]:
    return {
        "issuer": issuer,
        "authorization_endpoint": f"{issuer}/authorize",
        "token_endpoint": f"{issuer}/token",
        "userinfo_endpoint": f"{issuer}/userinfo",
        "jwks_uri": f"{issuer}/jwks",
        "response_types_supported": ["code"],
        "subject_types_supported": ["public"],
        "id_token_signing_alg_values_supported": ["RS256"],
        "scopes_supported": SCOPES,
        "token_endpoint_auth_methods_supported": ["client_secret_post", "client_secret_basic"],
        "code_challenge_methods_supported": ["S256"],
    }
