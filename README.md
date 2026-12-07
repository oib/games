# games — orangeIcebear games monorepo

Hub (`games.orangeicebear.at`) + browser games + the unified FastAPI
dispatcher that serves them all from one process.

## Layout

- `hub/` — static site for games.orangeicebear.at (deployed on ns2 host nginx)
- `games/<name>/` — one FastAPI app per game, routed by Host header
- `server/` — `dispatcher.py` (uvicorn ASGI multiplexer), `requirements.txt`,
  `games-unified.service`

## Deployment

- App container: Incus `games` on ns2 (`REDACTED-INTERNAL-IP`), repo cloned to
  `/srv/games`, service `games-unified.service` (uvicorn :8099).
- ns2 host nginx `games-migrated` proxies `*.orangeicebear.at` → :8099,
  and serves `games.orangeicebear.at` from `hub/`.
- `bythepowerofmemory` is intentionally NOT in this repo — it stays a
  separate checkout at `/var/www/bythepowerofmemory` and is still routed
  by the dispatcher.

## Updating a game

```
ssh games
cd /srv/games && git pull
sudo systemctl restart games-unified
```
