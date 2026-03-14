#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <schema|seed|reset>"
  exit 1
fi

ACTION="$1"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [[ -f "$ROOT_DIR/.env.local" ]]; then
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env.local"
elif [[ -f "$ROOT_DIR/.env" ]]; then
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env"
elif [[ -f "$ROOT_DIR/.env.example" ]]; then
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env.example"
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "DATABASE_URL is not set. Add it in .env.local or .env"
  exit 1
fi

SCHEMA_SQL="$ROOT_DIR/supabase/schema.sql"
SEED_SQL="$ROOT_DIR/supabase/seed.sql"

case "$ACTION" in
  schema)
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$SCHEMA_SQL"
    ;;
  seed)
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$SEED_SQL"
    ;;
  reset)
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 <<'SQL'
truncate table
  contact_inquiries, audit_logs, notifications, research_data, device_data,
  staff_assignments, compliance_records, consents, equipment, medications,
  quality_metrics, billing_codes, procedure_images, reports, procedures,
  schedules, patients, templates, specialties, users, organizations
restart identity cascade;
SQL
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$SCHEMA_SQL"
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$SEED_SQL"
    ;;
  *)
    echo "Invalid action: $ACTION"
    echo "Valid actions: schema | seed | reset"
    exit 1
    ;;
esac

echo "Done: $ACTION"
