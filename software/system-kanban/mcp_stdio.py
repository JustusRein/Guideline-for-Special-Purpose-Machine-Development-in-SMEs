#!/usr/bin/env python3
"""stdio bridge between an MCP client (e.g. Claude Desktop) and a running System-Kanban server.

Only the Python standard library is needed. Configuration through environment variables:

    SK_URL           address of the server, e.g. http://localhost:28780
                     (default: the port written by run.py (data/port.txt) or docker_up.py (.sk-port), else 28780)
    SK_ACCESS_TOKEN  access token, if the server uses one

Example entry for claude_desktop_config.json:

    "system-kanban": {
      "command": "python",
      "args": ["C:/path/to/system-kanban/mcp_stdio.py"],
      "env": {"SK_URL": "http://localhost:28780"}
    }
"""
import json
import os
import sys
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))


def server_url() -> str:
    if os.environ.get("SK_URL"):
        return os.environ["SK_URL"].rstrip("/")
    data_dir = os.environ.get("SK_DATA_DIR", os.path.join(HERE, "data"))
    for path in (os.path.join(HERE, ".sk-port"), os.path.join(data_dir, "port.txt")):
        try:
            with open(path) as f:
                return f"http://localhost:{int(f.read().strip())}"
        except (OSError, ValueError):
            pass
    return "http://localhost:28780"


def post(url: str, msg: dict):
    req = urllib.request.Request(url + "/mcp", data=json.dumps(msg).encode(),
                                 headers={"Content-Type": "application/json", "Accept": "application/json, text/event-stream"})
    if os.environ.get("SK_ACCESS_TOKEN"):
        req.add_header("Authorization", "Bearer " + os.environ["SK_ACCESS_TOKEN"])
    with urllib.request.urlopen(req, timeout=60) as r:
        body = r.read()
        return json.loads(body) if body else None


def main():
    url = server_url()
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except ValueError:
            continue
        try:
            out = post(url, msg)
        except (urllib.error.URLError, OSError) as e:
            if isinstance(msg, dict) and msg.get("id") is not None:
                out = {"jsonrpc": "2.0", "id": msg["id"],
                       "error": {"code": -32000, "message": f"System-Kanban server not reachable at {url}: {e}"}}
            else:
                out = None
        if out is not None:
            sys.stdout.write(json.dumps(out) + "\n")
            sys.stdout.flush()


if __name__ == "__main__":
    main()
