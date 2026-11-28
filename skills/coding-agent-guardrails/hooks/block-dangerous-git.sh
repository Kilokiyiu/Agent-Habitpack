#!/usr/bin/env bash
# Optional PreToolUse / beforeShellExecution guard for coding agents.
# Blocks catastrophic git commands. Prompts still require confirmation for
# deletes and other irreversible acts — this script is a second gate.
#
# Inspired by public MIT hook patterns (e.g. mattpocock/skills git-guardrails).
# Adapted for this pack; keep only catastrophic patterns so users do not
# disable the guard.

set -euo pipefail

INPUT=$(cat || true)
MODE="${1:-}"

extract_command() {
  local raw="$1"
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$raw" | jq -r '
      .tool_input.command // .toolInput.command // .command // empty
    ' 2>/dev/null || true
    return
  fi
  # Fallback without jq: first JSON string value for common keys.
  printf '%s' "$raw" | sed -n \
    -e 's/.*"tool_input"[[:space:]]*:[[:space:]]*{[^}]*"command"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' \
    -e 's/.*"toolInput"[[:space:]]*:[[:space:]]*{[^}]*"command"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' \
    -e 's/.*"command"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' \
    | head -n 1
}

COMMAND=$(extract_command "$INPUT")

if [ -z "${COMMAND}" ]; then
  if [ "$MODE" = "cursor" ]; then
    printf '%s\n' '{"permission":"allow"}'
  fi
  exit 0
fi

# POSIX ERE patterns. Prefer irreversible / remote-history risk over
# recoverable local cleanup (e.g. plain git status stays allowed).
DANGEROUS_PATTERNS=(
  'git[[:space:]]+push'
  'push[[:space:]]+--force'
  'git[[:space:]]+reset[[:space:]]+--hard'
  'reset[[:space:]]+--hard'
  'git[[:space:]]+clean[[:space:]]+-[a-zA-Z]*f'
  'git[[:space:]]+branch[[:space:]]+-D'
  'git[[:space:]]+checkout[[:space:]]+\.'
  'git[[:space:]]+restore[[:space:]]+\.'
)

deny_message() {
  local pattern="$1"
  printf '%s' "BLOCKED: matched dangerous pattern '${pattern}'. Do not retry or work around this; tell the user and wait for explicit confirmation."
}

json_escape() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'
}

for pattern in "${DANGEROUS_PATTERNS[@]}"; do
  if printf '%s\n' "$COMMAND" | grep -qE -- "$pattern"; then
    MSG=$(deny_message "$pattern")
    if [ "$MODE" = "cursor" ]; then
      ESC=$(json_escape "$MSG")
      printf '{"permission":"deny","agent_message":"%s"}\n' "$ESC"
      exit 0
    fi
    printf '%s\n' "$MSG" >&2
    exit 2
  fi
done

if [ "$MODE" = "cursor" ]; then
  printf '%s\n' '{"permission":"allow"}'
fi
exit 0
