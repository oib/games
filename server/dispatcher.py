import os
import io
import sys
import builtins
import contextvars
import importlib.util
from contextlib import AsyncExitStack

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAMES_ROOT = os.path.join(REPO_ROOT, "games")
HOME = REPO_ROOT

# host -> (name, app_dir, module_target)
# app_dir may be absolute (external checkouts) or a name under games/
GAMES = {
    "mindvault.orangeicebear.at":          ("mindvault",          "mindvault",          "main:app"),
    "emojievolution.orangeicebear.at":     ("emojievolution",     "emojievolution",     "main:app"),
    "flipnum.orangeicebear.at":            ("flipnum",            "flipnum",            "main:app"),
    "victorytimer.orangeicebear.at":       ("victorytimer",       "victorytimer",       "main:app"),
    "emojitrail.orangeicebear.at":         ("emojitrail",         "emojitrail",         "main:app"),
    "nummatch.orangeicebear.at":           ("nummatch",           "nummatch",           "main:app"),
    "wordcraze.orangeicebear.at":          ("wordcraze",          "wordcraze",          "main:app"),
    "bythepowerofmemory.orangeicebear.at": ("bythepowerofmemory", "/var/www/bythepowerofmemory", "main:app"),
    "minitactix.orangeicebear.at":         ("minitactix",         "minitactix",         "main:app"),
    "emojiriddle.orangeicebear.at":        ("emojiriddle",        "emojiriddle",        "main:app"),
    "trisolve.orangeicebear.at":           ("trisolve",           "trisolve",           "main:app"),
    "adventurehopper.orangeicebear.at":    ("adventurehopper",    "adventurehopper",    "main:app"),
    "noeyes.orangeicebear.at":             ("noeyes",             "noeyes",             "src.backend.main:app"),
}

APPS = {}       # host -> asgi app
APP_DIRS = {}   # host -> app_dir
ERRORS = {}

# --- per-request CWD emulation -------------------------------------------
# Each game app was written assuming CWD == its own directory (relative
# FileResponse/open/stat paths).  A ContextVar carries the owning game's
# dir per task; the shims below resolve relative paths against it.  This is
# race-free under asyncio: every request/ws task sees only its own value.

_req_cwd = contextvars.ContextVar("req_cwd", default=HOME)


def _abs(path):
    if isinstance(path, (str, bytes, os.PathLike)):
        s = os.fspath(path)
        if not os.path.isabs(s):
            return os.path.join(_req_cwd.get(), s)
    return path


_real_open = builtins.open
def _open(file, *a, **kw):
    return _real_open(_abs(file), *a, **kw)
builtins.open = _open
io.open = _open

_real_stat = os.stat
def _stat(path, *a, **kw):
    if "dir_fd" not in kw or kw.get("dir_fd") is None:
        path = _abs(path)
    return _real_stat(path, *a, **kw)
os.stat = _stat

_real_getcwd = os.getcwd
def _getcwd():
    return _req_cwd.get()
os.getcwd = _getcwd
# -------------------------------------------------------------------------


def _absolutize_static(routes):
    from starlette.staticfiles import StaticFiles
    from starlette.routing import Mount
    for route in routes:
        sub = getattr(route, "app", None)
        if isinstance(sub, StaticFiles):
            if not os.path.isabs(sub.directory):
                sub.directory = os.path.abspath(sub.directory)
            sub.all_directories = [
                d if os.path.isabs(d) else os.path.abspath(d)
                for d in getattr(sub, "all_directories", [])
            ]
        elif isinstance(route, Mount):
            _absolutize_static(getattr(route, "routes", []))


def _load(name, path, target):
    os.chdir(path)
    sys.path.insert(0, path)
    tok = _req_cwd.set(path)
    try:
        mod_name, _, attr = target.partition(":")
        if "." in mod_name:
            mod = __import__(mod_name, fromlist=[attr])
        else:
            unique = "g_" + name + "_main"
            spec = importlib.util.spec_from_file_location(unique, os.path.join(path, mod_name + ".py"))
            mod = importlib.util.module_from_spec(spec)
            sys.modules[unique] = mod
            spec.loader.exec_module(mod)
        app_obj = getattr(mod, attr)
        _absolutize_static(getattr(app_obj, "routes", []))
        return app_obj
    finally:
        _req_cwd.reset(tok)
        sys.path.remove(path)


for host, (name, path, target) in GAMES.items():
    if not os.path.isabs(path):
        path = os.path.join(GAMES_ROOT, path)
    try:
        APPS[host] = _load(name, path, target)
        APP_DIRS[host] = path
    except Exception as e:
        ERRORS[host] = repr(e)
        print(f"LOAD FAIL {host}: {e!r}", file=sys.stderr)

os.chdir(HOME)


async def application(scope, receive, send):
    if scope["type"] == "lifespan":
        stack = AsyncExitStack()
        while True:
            msg = await receive()
            if msg["type"] == "lifespan.startup":
                try:
                    for host, sub in APPS.items():
                        tok = _req_cwd.set(APP_DIRS[host])
                        try:
                            ctx = sub.router.lifespan_context(sub)
                            await stack.enter_async_context(ctx)
                        finally:
                            _req_cwd.reset(tok)
                    await send({"type": "lifespan.startup.complete"})
                except BaseException as e:
                    await send({"type": "lifespan.startup.failed", "message": repr(e)})
            elif msg["type"] == "lifespan.shutdown":
                await stack.aclose()
                await send({"type": "lifespan.shutdown.complete"})
                return
        return

    host = b""
    for k, v in scope["headers"]:
        if k == b"host":
            host = v
            break
    name = host.decode(errors="replace").split(":")[0]
    sub = APPS.get(name)
    if sub is None:
        if scope["type"] == "http":
            body = ("unknown host or load failure: " + ERRORS.get(name, "")).encode()
            await send({"type": "http.response.start", "status": 404,
                        "headers": [[b"content-type", b"text/plain"]]})
            await send({"type": "http.response.body", "body": body})
        return
    _req_cwd.set(APP_DIRS[name])
    await sub(scope, receive, send)


app = application
