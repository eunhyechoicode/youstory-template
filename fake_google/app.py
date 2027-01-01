# 가짜 구글. 개발과 테스트에서 구글 로그인을 대신합니다.
# 구글과 같은 규격(OpenID Connect)으로 대답하므로 앱은 설정만 바꿔서 진짜 구글로 넘어갑니다.
from base64 import b64decode
from urllib.parse import unquote

from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse, Response

from fake_google import authorize
from fake_google.accounts import Profile
from fake_google.config import Settings
from fake_google.discovery import discovery_of
from fake_google.oauth_error import OAuthError
from fake_google.pages import accounts_page, error_page
from fake_google.tokens import Tokens

NO_STORE = {"cache-control": "no-store"}


async def form_of(request: Request) -> dict[str, str]:
    return {name: str(value) for name, value in (await request.form()).items()}


def client_of(request: Request, form: dict[str, str]) -> tuple[str | None, str | None]:
    """앱의 번호와 비밀번호는 Authorization header로도, 본문으로도 올 수 있습니다."""
    header = request.headers.get("authorization", "")
    if not header.startswith("Basic "):
        return form.get("client_id"), form.get("client_secret")
    client_id, _, secret = b64decode(header.removeprefix("Basic ")).decode().partition(":")
    return unquote(client_id), unquote(secret)


def create_fake_google(settings: Settings) -> FastAPI:
    app = FastAPI(title="가짜 구글")
    tokens = Tokens(settings)

    @app.exception_handler(OAuthError)
    def answer_error(request: Request, error: OAuthError) -> Response:
        # 사람이 보는 주소(/authorize)의 오류는 화면으로, 나머지는 규격의 JSON으로 대답합니다.
        if request.url.path == "/authorize":
            return HTMLResponse(error_page(error.code, error.message), error.status, NO_STORE)
        return JSONResponse({"error": error.code, "error_description": error.message}, error.status, NO_STORE)

    @app.get("/.well-known/openid-configuration")
    def discover() -> dict[str, str | list[str]]:
        return discovery_of(settings.oidc_issuer)

    @app.get("/jwks")
    def public_keys() -> dict[str, list[dict[str, object]]]:
        return tokens.public_keys()

    @app.get("/authorize")
    def show_accounts(request: Request) -> HTMLResponse:
        query = dict(request.query_params)
        authorize.check(settings, query)
        return HTMLResponse(accounts_page(query), headers=NO_STORE)

    @app.post("/authorize")
    async def choose_account(request: Request) -> RedirectResponse:
        return RedirectResponse(authorize.finish(settings, tokens, await form_of(request)), 303, NO_STORE)

    @app.post("/token")
    async def exchange(request: Request) -> JSONResponse:
        form = await form_of(request)
        return JSONResponse(tokens.exchange(form, client_of(request, form)), headers=NO_STORE)

    @app.get("/userinfo")
    def user_info(request: Request) -> Profile:
        return tokens.profile_for(request.headers.get("authorization", "").removeprefix("Bearer "))

    return app
