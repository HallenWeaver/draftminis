#!/bin/sh
set -e

mkdir -p /data/uploads

echo "Running database migrations..."
npm run db:migrate

echo "Starting DraftMinis..."
exec npm start
