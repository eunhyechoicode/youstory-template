# server/openapi.json을 씁니다: make openapi
# 주소나 모양(schemas.py)을 고친 뒤에 실행합니다. 화면의 타입(web/src/api-schema.d.ts)이 이 파일에서 나옵니다.
import json
from pathlib import Path

from server.app import create_app

Path("server/openapi.json").write_text(json.dumps(create_app().openapi(), ensure_ascii=False, indent=2) + "\n")
