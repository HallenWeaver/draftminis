#!/bin/sh
set -e

mkdir -p /data/uploads

echo "Running database migrations..."
npm run db:migrate

echo "Seeding lookup data..."
npm run db:seed

echo "Starting DraftMinis..."
exec npm start
