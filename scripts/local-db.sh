#!/usr/bin/env bash
# Local PostgreSQL 16 cluster for DEVELOPMENT and TESTS only.
# Data lives in var/pg (gitignored). Listens on 127.0.0.1 only.
# Usage: bash scripts/local-db.sh [start|stop|status|psql|reset]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PGBIN="${PGBIN:-/usr/lib/postgresql/16/bin}"
PGPORT="${PGPORT:-54329}"
DATA="$ROOT/var/pg"
SOCK="$ROOT/var/pgsock"
PASSFILE="$ROOT/var/pg-superuser.pass"
ENVFILE="$ROOT/.env.local"
cmd="${1:-start}"

as_pg() {
  if [ "$(id -u)" = "0" ]; then runuser -u postgres -- "$@"; else "$@"; fi
}

init() {
  mkdir -p "$ROOT/var" "$SOCK"
  if [ "$(id -u)" = "0" ]; then chown postgres:postgres "$SOCK"; chmod 755 "$ROOT/var"; fi
  if [ ! -s "$PASSFILE" ]; then
    umask 077; head -c 24 /dev/urandom | base64 | tr -d '/+=' > "$PASSFILE"
  fi
  if [ ! -f "$DATA/PG_VERSION" ]; then
    mkdir -p "$DATA"
    [ "$(id -u)" = "0" ] && chown postgres:postgres "$DATA"
    local tmp; tmp="$(mktemp)"; cp "$PASSFILE" "$tmp"; chmod 644 "$tmp"
    as_pg "$PGBIN/initdb" -D "$DATA" -U postgres --pwfile="$tmp" \
      --auth-local=scram-sha-256 --auth-host=scram-sha-256 -E UTF8 --locale=C.UTF-8 >/dev/null
    rm -f "$tmp"
    cat >> "$DATA/postgresql.conf" <<CONF
listen_addresses = '127.0.0.1'
port = $PGPORT
unix_socket_directories = '$SOCK'
fsync = off
synchronous_commit = off
CONF
  fi
}

write_env() {
  local pw; pw="$(cat "$PASSFILE")"
  touch "$ENVFILE"; chmod 600 "$ENVFILE"
  if ! grep -q '^DATABASE_ADMIN_URL=' "$ENVFILE"; then
    echo "DATABASE_ADMIN_URL=postgres://postgres:${pw}@127.0.0.1:${PGPORT}/postgres" >> "$ENVFILE"
  fi
}

case "$cmd" in
  start)
    init
    if ! as_pg "$PGBIN/pg_ctl" -D "$DATA" status >/dev/null 2>&1; then
      as_pg "$PGBIN/pg_ctl" -D "$DATA" -l "$DATA/server.log" -w start >/dev/null
    fi
    write_env
    echo "postgres dev cluster up on 127.0.0.1:$PGPORT (data: var/pg). Admin URL written to .env.local"
    ;;
  stop) as_pg "$PGBIN/pg_ctl" -D "$DATA" -w stop ;;
  status) as_pg "$PGBIN/pg_ctl" -D "$DATA" status ;;
  psql) PGPASSWORD="$(cat "$PASSFILE")" "$PGBIN/psql" -h 127.0.0.1 -p "$PGPORT" -U postgres "${2:-photographer_set}" ;;
  reset)
    as_pg "$PGBIN/pg_ctl" -D "$DATA" -w stop >/dev/null 2>&1 || true
    rm -rf "$DATA"; echo "cluster removed; run start again" ;;
  *) echo "unknown command: $cmd" >&2; exit 2 ;;
esac
