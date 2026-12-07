#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 1 ] || [ -z "${1:-}" ]; then
  echo "Usage: bash init_company.sh <project_path> [project_name]" >&2
  exit 1
fi

PROJECT_PATH="$1"
PROJECT_NAME="${2:-New Virtual Company Project}"

COMPANY_DIR="${PROJECT_PATH%/}/.company"
mkdir -p "$COMPANY_DIR"

# Safe JSON string escaper compatible with macOS Bash 3.2+ and Linux
json_escape() {
  printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' | tr '\n\r\t' '   '
}

ESCAPED_PROJECT_NAME="$(json_escape "$PROJECT_NAME")"
NOW_ISO="$(date -u +"%Y-%m-%dT%H:%M:%SZ")"

BACKLOG_PATH="$COMPANY_DIR/BACKLOG.json"
if [ ! -f "$BACKLOG_PATH" ]; then
  cat > "$BACKLOG_PATH" <<EOF
{
  "project_name": "$ESCAPED_PROJECT_NAME",
  "updated_at": "$NOW_ISO",
  "overall_status": "gate_1_discovery",
  "self_healing_iteration": 0,
  "max_retries": 2,
  "qa_slots": {
    "qa-lead": { "role": "vc_qa_automation_agent", "model": "gemini-4-neon-high", "status": "STANDING BY" },
    "qa-retester": { "role": "vc_qa_retester_agent", "model": "gemini-4-hydrogen-high", "status": "STANDING BY" }
  },
  "coder_pool": {
    "junior-coder-1": { "role": "vc_junior_coder_agent", "model": "gemini-4-neon-high", "status": "STANDING BY", "current_task": null },
    "junior-coder-2": { "role": "vc_junior_coder_agent", "model": "gemini-4-neon-high", "status": "STANDING BY", "current_task": null },
    "junior-coder-3": { "role": "vc_junior_coder_agent", "model": "gemini-4-neon-high", "status": "STANDING BY", "current_task": null },
    "intern-coder-1": { "role": "vc_intern_coder_agent", "model": "gemini-4-hydrogen-high", "status": "STANDING BY", "current_task": null },
    "intern-coder-2": { "role": "vc_intern_coder_agent", "model": "gemini-4-hydrogen-high", "status": "STANDING BY", "current_task": null }
  },
  "tickets": [],
  "bugs": []
}
EOF
fi

COMMAND_QUEUE_PATH="$COMPANY_DIR/COMMAND_QUEUE.json"
if [ ! -f "$COMMAND_QUEUE_PATH" ]; then
  cat > "$COMMAND_QUEUE_PATH" <<EOF
{
  "updated_at": "$NOW_ISO",
  "commands": []
}
EOF
fi

ACTIVITY_LOG_PATH="$COMPANY_DIR/ACTIVITY_LOG.jsonl"
if [ ! -f "$ACTIVITY_LOG_PATH" ]; then
  printf '{"timestamp":"%s","agent":"Delivery Director","model":"System","message":"Khoi tao khong gian quan tri .company/ chuan v2.0 (Dual-QA Streaming, Dynamic Coder Pool, Worktree Isolation, Live Telemetry, max_retries: 2)."}\n' "$NOW_ISO" > "$ACTIVITY_LOG_PATH"
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE_RULES_PATH="$SCRIPT_DIR/../templates/RULES.md"
TARGET_RULES_PATH="$COMPANY_DIR/RULES.md"
if [ -f "$TEMPLATE_RULES_PATH" ] && [ ! -f "$TARGET_RULES_PATH" ]; then
  cp "$TEMPLATE_RULES_PATH" "$TARGET_RULES_PATH"
fi

for wrapper in run_check.sh run_check.ps1; do
  SRC_WRAPPER="$SCRIPT_DIR/../templates/$wrapper"
  DST_WRAPPER="$COMPANY_DIR/$wrapper"
  if [ -f "$SRC_WRAPPER" ]; then
    cp "$SRC_WRAPPER" "$DST_WRAPPER"
    chmod +x "$DST_WRAPPER" || true
  fi
done

echo "Initialized .company/ v2.6 workspace at $COMPANY_DIR (max_retries = 2, OS timeout wrapper = run_check.sh)"
