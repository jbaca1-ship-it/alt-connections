#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

echo "[launch:clean] Starting clean launcher..."

if [[ ! -f ".env" ]]; then
  echo "[launch:clean] Missing .env file. Copying from .env.example"
  cp .env.example .env
  echo "[launch:clean] Please edit .env, then run npm run launch:clean again."
  exit 1
fi

if ! command -v brew >/dev/null 2>&1; then
  echo "[launch:clean] Homebrew not found. Please start PostgreSQL manually."
  exit 1
fi

if brew services list | grep -q "postgresql@16"; then
  status=$(brew services list | awk '/postgresql@16/ {print $2}')
  if [[ "$status" != "started" ]]; then
    echo "[launch:clean] Starting PostgreSQL service..."
    brew services start postgresql@16 >/dev/null
  else
    echo "[launch:clean] PostgreSQL service already running."
  fi
else
  echo "[launch:clean] postgresql@16 is not installed via Homebrew."
  echo "[launch:clean] Install with: brew install postgresql@16"
  exit 1
fi

DB_URL=$(grep '^DATABASE_URL=' .env | cut -d '=' -f2- | sed 's/^"//; s/"$//')
if [[ -z "$DB_URL" ]]; then
  echo "[launch:clean] DATABASE_URL is missing in .env"
  exit 1
fi

DB_NAME="$(echo "$DB_URL" | sed -E 's#^[a-zA-Z0-9+.-]+://##; s#\?.*$##; s#.*/##')"
if [[ -z "$DB_NAME" ]]; then
  DB_NAME="altconnections"
fi

echo "[launch:clean] Ensuring database exists: $DB_NAME"
if ! psql -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" | grep -q 1; then
  createdb "$DB_NAME"
  echo "[launch:clean] Created database: $DB_NAME"
fi

echo "[launch:clean] Resetting database schema via Prisma..."
npx prisma migrate reset --force --skip-seed >/dev/null

echo "[launch:clean] Seeding development data..."
npm run db:seed >/dev/null

echo "[launch:clean] Starting Next.js dev server at http://localhost:3000"
exec npm run dev
