# 로그인 요청을 검사하고, 계정을 고른 사람을 앱으로 돌려보냅니다.
from collections.abc import Mapping
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from fake_google.config import Settings
from fake_google.oauth_error import OAuthError
from fake_google.tokens import Tokens


def check(settings: Settings, query: Mapping[str, str]) -> None:
    """구글처럼, 앱의 번호나 돌아갈 주소가 틀리면 여기서 보여 주고 그 주소로는 보내지 않습니다."""
    if query.get("client_id") != settings.oidc_client_id:
        raise OAuthError("invalid_client", "The OAuth client was not found.", 401)
    if query.get("redirect_uri") != settings.oidc_redirect_uri:
        raise OAuthError("redirect_uri_mismatch", f"Not registered: {query.get('redirect_uri')}")
    if query.get("response_type") != "code":
        raise OAuthError("unsupported_response_type", "response_type must be code")
    if "openid" not in query.get("scope", "").split(" "):
        raise OAuthError("invalid_scope", "scope must include openid")
    if "code_challenge" in query and query.get("code_challenge_method") != "S256":
        raise OAuthError("invalid_request", "code_challenge_method must be S256")


def finish(settings: Settings, tokens: Tokens, form: Mapping[str, str]) -> str:
    """계정을 골랐으면 코드를, 취소했으면 access_denied를 붙인 주소를 돌려줍니다."""
    check(settings, form)
    back = urlsplit(form["redirect_uri"])
    added = dict(parse_qsl(back.query))
    if form.get("state"):
        added["state"] = form["state"]
    email = form.get("account", "").strip().lower()
    if email:
        added["code"] = tokens.issue_code(email, form)
    else:
        added["error"] = "access_denied"
    return urlunsplit(back._replace(query=urlencode(added)))
