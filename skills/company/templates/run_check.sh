#!/usr/bin/env bash
set -uo pipefail

WORKDIR="."
TIMEOUT_SEC=90

while getopts ":d:t:" opt; do
  case "$opt" in
    d) WORKDIR="$OPTARG" ;;
    t) TIMEOUT_SEC="$OPTARG" ;;
    *) echo "Usage: bash run_check.sh [-d workdir] [-t timeout_sec] \"<command>\"" >&2; exit 2 ;;
  esac
done
shift $((OPTIND - 1))

if [ "$#" -lt 1 ]; then
  echo "Usage: bash run_check.sh [-d workdir] [-t timeout_sec] \"<command>\"" >&2
  exit 2
fi

CMD="$*"
cd "$WORKDIR" || exit 1

if command -v timeout >/dev/null 2>&1; then
  timeout -k 5 "$TIMEOUT_SEC" bash -lc "$CMD"
  RC=$?
  if [ "$RC" -eq 124 ] || [ "$RC" -eq 137 ]; then
    echo "[TIMEOUT] Killed hung command after ${TIMEOUT_SEC}s (workdir: $PWD): $CMD" >&2
    exit 124
  fi
  exit "$RC"
fi

# Portable fallback for macOS without GNU coreutils timeout
bash -lc "$CMD" &
CMD_PID=$!
(
  sleep "$TIMEOUT_SEC"
  if kill -0 "$CMD_PID" 2>/dev/null; then
    echo "[TIMEOUT] Killed hung command after ${TIMEOUT_SEC}s (workdir: $PWD): $CMD" >&2
    pkill -TERM -P "$CMD_PID" 2>/dev/null || true
    kill -TERM "$CMD_PID" 2>/dev/null || true
    sleep 2
    pkill -KILL -P "$CMD_PID" 2>/dev/null || true
    kill -KILL "$CMD_PID" 2>/dev/null || true
  fi
) &
WATCH_PID=$!

wait "$CMD_PID"
RC=$?
kill "$WATCH_PID" 2>/dev/null || true
wait "$WATCH_PID" 2>/dev/null || true

if [ "$RC" -eq 143 ] || [ "$RC" -eq 137 ]; then
  exit 124
fi
exit "$RC"
