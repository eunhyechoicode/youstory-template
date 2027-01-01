# 서버를 켭니다: make dev가 부릅니다. 포트는 설정 SERVER_PORT의 것입니다.
import uvicorn

from server.config import get_settings

# 이 컴퓨터에서만 접속할 수 있게 127.0.0.1로만 엽니다. 개발용이라 코드를 고치면 스스로 다시 켜집니다.
uvicorn.run("server.app:app", host="127.0.0.1", port=get_settings().server_port, reload=True)
