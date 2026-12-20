NAME = skinnk
TEST_OWNER := make-test-owner-token-0000000000000000

all: up

env:
	@if [ ! -f .env ]; then \
		pw=$$(openssl rand -hex 24); \
		sed "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$$pw/" .env.example > .env; \
		echo "  created .env with a random database password"; \
	fi

up: env
	docker compose up -d --build
	@echo ""
	@echo "  skinnk is running"
	@echo "  ui:       http://localhost:3001"
	@echo "  health:   http://localhost:3001/health"
	@echo ""

prod: env
	@grep -q '^DOMAIN=.' .env || (echo "  set DOMAIN (and BASE_URL=https://<domain>) in .env first" && exit 1)
	docker compose --profile https up -d --build
	@echo ""
	@echo "  skinnk is live on https://$$(grep '^DOMAIN=' .env | cut -d= -f2)"
	@echo ""

down:
	docker compose --profile https down

stop:
	docker compose stop

restart:
	docker compose restart api

logs:
	docker compose logs -f api

logs-db:
	docker compose logs -f db

seed:
	docker compose exec api node prisma/seed.js

status:
	@docker compose ps

clean:
	docker compose --profile https down -v --rmi local
	@echo "everything wiped. fresh start."

rebuild:
	docker compose down
	docker compose up -d --build

shell:
	docker compose exec api sh

db-shell:
	docker compose exec db sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

health:
	@curl -s http://localhost:3001/health | python3 -m json.tool 2>/dev/null || echo "api is not responding"

test:
	@echo "creating a test link..."
	@curl -s -X POST http://localhost:3001/api/links \
		-H "Content-Type: application/json" -H "x-skinnk-owner: $(TEST_OWNER)" \
		-d '{"url":"https://github.com/100martini","expiresInDays":7}' | python3 -m json.tool
	@echo ""
	@echo "listing the test owner's links..."
	@curl -s http://localhost:3001/api/links -H "x-skinnk-owner: $(TEST_OWNER)" | python3 -m json.tool

.PHONY: all env up prod down stop restart logs logs-db seed status clean rebuild shell db-shell health test
