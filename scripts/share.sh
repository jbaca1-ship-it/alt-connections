#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

DB_URL="${1:-}"
if [[ -z "$DB_URL" ]]; then
  echo "[share] Usage: altconnections share \"postgresql://...\""
  exit 1
fi

if [[ "$DB_URL" != postgresql://* && "$DB_URL" != postgres://* ]]; then
  echo "[share] DATABASE_URL must begin with postgresql:// or postgres://"
  exit 1
fi

echo "[share] Checking Vercel account..."
npx vercel whoami >/dev/null

echo "[share] Setting production DATABASE_URL..."
printf '%s\n' "$DB_URL" | npx vercel env update DATABASE_URL production >/dev/null 2>&1 || \
  printf '%s\n' "$DB_URL" | npx vercel env add DATABASE_URL production >/dev/null

echo "[share] Deploying production build..."
npx vercel --prod --yes >/dev/null

echo "[share] Done."
echo "[share] Live site: https://altconnections.vercel.app"
echo "[share] Admin login: https://altconnections.vercel.app/admin/login"
