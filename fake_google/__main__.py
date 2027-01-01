# 가짜 구글을 켭니다: make dev가 부릅니다. 포트는 설정 OIDC_ISSUER의 것입니다.
import uvicorn

from fake_google.app import create_fake_google
from fake_google.config import Settings

settings = Settings()
# 이 컴퓨터에서만 접속할 수 있게 127.0.0.1로만 엽니다.
# localhost라고 쓰면 컴퓨터에 따라 ::1만 열려서 닿지 않을 때가 있습니다.
uvicorn.run(create_fake_google(settings), host="127.0.0.1", port=settings.port)
