#!/usr/bin/env sh
set -eu

echo "Waiting for PostgreSQL..."
until pg_isready -d "$DATABASE_URL" >/dev/null 2>&1; do
  sleep 1
done

echo "Applying database bootstrap SQL..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f prisma/bootstrap.sql >/dev/null

echo "Starting backend..."
npm run start
