# 명령의 문. 화면(web/, npm)과 서버(server/, uv)의 도구를 여기서 부릅니다. CI도 같은 명령을 돌립니다.
# 이름 뒤의 ## 설명이 make help에 나옵니다.
.PHONY: help setup dev dev-server dev-google dev-web format check test openapi migration ui-add
.DEFAULT_GOAL := help

# Python의 버전은 .tool-versions 한곳에 있습니다. uv가 그 버전을 쓰고, 없으면 받습니다.
# 화면이 열리는 포트. 두 사람이 함께 켤 때만 바꿉니다: make dev WEB_PORT=3100
WEB_PORT ?= 3000

export UV_PYTHON := $(shell awk '$$1 == "python" { print $$2 }' .tool-versions)

help: ## 명령의 목록
	@grep -E '^[a-z-]+:.*## ' Makefile | sed 's/:.*## /\t/'

setup: ## 받은 뒤 한 번, 설정이 늘었을 때 다시: 패키지를 받고 .env를 만듦
	uv sync
	npm ci --prefix web
	uv run python -m scripts.setup

dev: ## 화면(3000), 서버(SERVER_PORT), 가짜 구글(9000)을 함께 켬
	$(MAKE) -j3 dev-server dev-google dev-web

dev-server:
	uv run python -m server

dev-google:
	uv run python -m fake_google

dev-web:
	npm run dev --prefix web -- --port $(WEB_PORT)

format: ## 코드의 모양을 하나로 맞춤
	uv run ruff format .
	uv run ruff check --fix .
	npm run format --prefix web

check: ## 모양, lint, 타입, build, 만들어지는 파일이 지금 것인지 확인. PR을 열기 전에 통과해야 함
	uv run ruff format --check .
	uv run ruff check .
	uv run mypy
	npm run format:check --prefix web
	npm run lint --prefix web
	npm run typecheck --prefix web
	npm run build --prefix web
	$(MAKE) openapi
	git diff --exit-code -- server/openapi.json web/src/api

test: ## 서버와 규칙의 테스트(pytest), 화면의 테스트(vitest)
	uv run pytest
	npm test --prefix web

openapi: ## 주소나 모양을 고친 뒤: server/openapi.json과 화면이 서버를 부르는 코드(web/src/api/)를 다시 만듦
	uv run python -m scripts.openapi
	npm run api --prefix web

migration: ## 표의 모양(models.py)을 고친 뒤: make migration name=series
	uv run alembic revision --autogenerate -m "$(name)" \
		--rev-id $$(printf '%04d' $$(( $$(ls server/db/migrations/versions/*.py | wc -l) + 1 )))

ui-add: ## shadcn의 부품을 더하거나 새로 받음: make ui-add name=dialog
	npm run ui:add --prefix web -- $(name)
