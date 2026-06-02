#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
cd "$ROOT_DIR"

upsert_env() {
  file_path=$1
  key=$2
  value=$3
  tmp_file=$(mktemp)

  awk -v key="$key" -v value="$value" '
    BEGIN { updated = 0 }
    $0 ~ "^" key "=" {
      print key "=" value
      updated = 1
      next
    }
    { print }
    END {
      if (!updated) {
        print key "=" value
      }
    }
  ' "$file_path" > "$tmp_file"

  mv "$tmp_file" "$file_path"
}

if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
fi

if [ ! -f frontend/.env.local ]; then
  cp frontend/.env.example frontend/.env.local
fi

if [ ! -f ai-service/.env ]; then
  cp ai-service/.env.example ai-service/.env
fi

upsert_env backend/.env DATABASE_URL postgresql://postgres:postgres@localhost:5433/teralead
upsert_env backend/.env DIRECT_URL postgresql://postgres:postgres@localhost:5433/teralead
upsert_env backend/.env FRONTEND_URL http://localhost:3000
upsert_env backend/.env AI_SERVICE_URL http://localhost:8000
upsert_env frontend/.env.local NEXT_PUBLIC_API_BASE_URL http://localhost:4000

echo "Starting PostgreSQL on localhost:5433..."
docker compose up -d postgres

echo "Waiting for PostgreSQL to become ready..."
attempt=0
until docker compose exec -T postgres pg_isready -U postgres >/dev/null 2>&1; do
  attempt=$((attempt + 1))
  if [ "$attempt" -ge 60 ]; then
    echo "PostgreSQL did not become ready in time." >&2
    exit 1
  fi
  sleep 1
done

echo "Preparing Prisma client and demo data..."
npm --prefix backend run prisma:generate
docker compose exec -T postgres psql -U postgres -d teralead < backend/prisma/bootstrap.sql >/dev/null
npm --prefix backend run prisma:seed

echo "Local setup complete."
echo "Run 'npm run dev' to start the backend and frontend."
