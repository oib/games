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
- `bythepowerofmemory` lives in this repo too (`games/bythepowerofmemory`);
  its runtime `game.db` is gitignored state, copied into place on deploy.

## Dependencies

One shared venv for all games: `server/requirements.txt` (frozen from the
production venv). Per-game requirements.txt files were removed — if a game
gains a new dependency, add it there and rebuild `server/venv` on the
container.

## Updating a game

```
ssh games
cd /srv/games && git pull
sudo systemctl restart games-unified
```
