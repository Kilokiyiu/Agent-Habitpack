# Optional hard gates (hooks)

## What is this?

Prompts in this skill ask the agent to confirm before destructive work. Long chats dilute prompts. A **hook** sits outside the model: when the agent tries a matching shell command, the harness blocks it before the command runs.

These files are **examples**. They are not enabled by copying the skill alone. Install them into your agent config when you want a hard gate for catastrophic git commands.

## What the example blocks

The script [block-dangerous-git.sh](block-dangerous-git.sh) targets irreversible or remote-history risk:

- `git push` (including `--force`)
- `git reset --hard`
- `git clean -f` / `-fd` (and similar `-f` variants)
- `git branch -D`
- `git checkout .` / `git restore .`

It deliberately does **not** block routine local commands such as `git status` or `git diff`. Over-blocking trains people to turn guards off. Obfuscated equivalents (`python -c "..."`, nested shells) can slip past regex hooks — treat this as accident prevention, not a sandbox.

Pair with rule 03 (destructive ops): if a hook blocks a command, the agent must tell you and wait — not invent a workaround.

## Claude Code

1. Copy the script into the project (or your home directory):

```bash
mkdir -p .claude/hooks
cp block-dangerous-git.sh .claude/hooks/
chmod +x .claude/hooks/block-dangerous-git.sh
```

2. Merge into `.claude/settings.json` (do not wipe unrelated settings):

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/block-dangerous-git.sh"
          }
        ]
      }
    ]
  }
}
```

3. Smoke-test:

```bash
echo '{"tool_input":{"command":"git push --force"}}' | .claude/hooks/block-dangerous-git.sh
# expect exit code 2 and a BLOCKED message on stderr
```

## Cursor

1. Copy the same script (project or user hooks directory).

2. Wire `beforeShellExecution` in `.cursor/hooks.json` (or the user-level hooks file). Pass the `cursor` argument so the script returns Cursor’s deny JSON:

```json
{
  "version": 1,
  "hooks": {
    "beforeShellExecution": [
      {
        "command": "/ABSOLUTE/PATH/TO/block-dangerous-git.sh cursor",
        "failClosed": false
      }
    ]
  }
}
```

Use an **absolute** path. Set `failClosed` to `false`: some Cursor background hosts cannot run hooks, and fail-closed would block every shell command there.

## Layering reminder

| Layer | Role |
|-------|------|
| Always-on prompts (`AGENTS.md` / this skill) | Habits: scope, honesty, ask-before-delete |
| Path-scoped rules | Module-only conventions |
| Skills | Procedures loaded on demand |
| Hooks / permissions / CI | Non-negotiable safety |

Put only catastrophic patterns in hooks. Keep recoverable confirmations (ordinary file deletes you still want to allow after a yes) in prompts and permission “ask” rules.

More context: [../reference.md](../reference.md).
