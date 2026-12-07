# Security audit — 7 Dec 2026

Audit of the `oib/games` monorepo after consolidation from per-game repos.

## Fixed

| # | Severity | Issue | Fix |
|---|----------|-------|-----|
| 1 | **Critical** | `noeyes /api/speech/festival` — user text interpolated into `espeak-ng` shell command (`shell=True`) = unauthenticated RCE; service ran as root | List-form subprocess, no shell |
| 2 | **Critical** | Hardcoded postgres password in `bythepowerofmemory/database.py`, committed to public repo | Password rotated; `DATABASE_URL` now required from `/etc/games-secrets.env` |
| 3 | High | `emojievolution` — LLM output injected into `innerHTML` unsanitized (XSS) | HTML-escaped in `app.js` |
| 4 | High | `mindvault /generate/{length}` unbounded (memory/CPU DoS) | Capped at 1–64 |
| 5 | High | Service ran as **root** | `User=games` in unit; `/srv/games` owned by games |
| 6 | Medium | `emojievolution /api/status` leaked full `OPENWEBUI_API_KEY` + server paths | Fields removed |
| 7 | Medium | Dead `ollama.js` in wordcraze with hardcoded bearer key | File deleted; key revoked separately |
| 8 | Medium | `bythepowerofmemory /api/log` — unauthenticated log forging/disk-fill, unused by frontend | Endpoint removed |
| 9 | Low | `emojievolution /api/test-connection` debug endpoint probing hardcoded internal IP | Removed |
| 10 | Low | noeyes wrote `/tmp/festival_debug.log` on every speech-status poll | Removed |
| 11 | Low | Deprecated `@app.on_event` | Migrated to lifespan (btpom, flipnum) |
| 12 | Low | Unvalidated inputs | `Score.player` max 64 chars; emojitrail ws room/player IDs capped |

## Mitigations outside this repo

- **LLM endpoint rate limiting** (public unauthenticated inference):
  ns2 host nginx `games-migrated` — `limit_req_zone llmgen` at 6 r/m per IP,
  applied to `wordcraze /api/start` and `emojievolution /api/llm-check`
  (burst 4). Verified with parallel-burst test returning 503s.
  **Note: this nginx config is NOT in git** — it lives on the ns2 host.

## Known accepted risks

- No authentication anywhere — highscore/score endpoints are open to
  manipulation by design (kids' games).
- `emojitrail` multiplayer rooms are unauthenticated; IDs are
  length-capped but anyone can join any room.
- LLM output quality/safety depends on `gemma3:1b` — content is shown to
  children in emojievolution/wordcraze (mitigated by system prompts).

## Deployment facts

- Container `games` (Incus on ns2, `REDACTED-INTERNAL-IP`): repo at `/srv/games`,
  service `games-unified.service` (uvicorn :8099, user `games`).
- Secrets in `/etc/games-secrets.env` on the container: `OPENWEBUI_*`
  (really Ollama at `REDACTED-INTERNAL-IP:11434`, key ignored but must be set),
  `DATABASE_URL` (postgres on the container itself).
- Hub site served by ns2 host nginx from its own clone at `/srv/games/hub`.
- `game.db` (sqlite) and mindvault `credentials.txt`/`highscores.txt`
  are runtime state, gitignored.
