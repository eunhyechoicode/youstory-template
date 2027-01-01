# taxonomy/가 다른 폴더에 내놓는 것. 다른 폴더는 이 파일만 가져옵니다. 쓰는 곳이 생긴 것만 내놓습니다.
from server.taxonomy.first_genres import add_first_genres
from server.taxonomy.routes import router

__all__ = ["add_first_genres", "router"]
