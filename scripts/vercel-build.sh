#!/bin/sh
# Vercel runs this instead of "build" (via the vercel-build script).
# Production deploys apply pending database migrations before building, so new
# tables exist before the new code goes live. Preview deploys never migrate:
# they may share the production database, and an unmerged branch must not
# change it. Migrations use the direct (unpooled) connection when available.
set -e

if [ "$VERCEL_ENV" = "production" ]; then
  echo "Applying database migrations..."
  DATABASE_URL="${DATABASE_URL_UNPOOLED:-$DATABASE_URL}" npx prisma migrate deploy
fi

npx next build
