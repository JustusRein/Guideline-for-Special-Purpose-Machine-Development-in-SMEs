#!/usr/bin/env python3
"""Start System-Kanban in Docker on a free, rarely used localhost port.

    python docker_up.py              # start (or show the running instance)
    python docker_up.py --network    # also reachable from other computers in the network
    python docker_up.py --port 31415 # preferred port
    python docker_up.py --stop       # stop the container (data is kept)
    python docker_up.py --logs       # show the server log

The script searches a free port in a rarely used range (28780-28799, then upwards),
writes it to .env, starts `docker compose up -d --build`, waits until the web API answers,
and opens the browser. Only the Python standard library and Docker are needed.
"""
import argparse
import json
import os
import shutil
import socket
import subprocess
import sys
import time
import urllib.request
import webbrowser

HERE = os.path.dirname(os.path.abspath(__file__))
ENV_FILE = os.path.join(HERE, ".env")
PORT_FILE = os.path.join(HERE, ".sk-port")
DEFAULT_PORT = 28780  # rarely used, below the ephemeral port ranges of Linux (32768+) and Windows (49152+)


def port_free(bind: str, port: int) -> bool:
    probe = "127.0.0.1" if bind in ("0.0.0.0", "") else bind
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.3)
        if s.connect_ex((probe, port)) == 0:
            return False
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        try:
            s.bind((bind, port))
            return True
        except OSError:
            return False


def find_port(bind: str, preferred: int) -> int:
    for p in list(range(preferred, preferred + 20)) + list(range(28800, 29800)):
        if port_free(bind, p):
            return p
    sys.exit("No free port found between 28780 and 29799. Use --port to choose another one.")


def read_env() -> dict:
    env = {}
    if os.path.exists(ENV_FILE):
        for line in open(ENV_FILE, encoding="utf-8"):
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip()
    return env


def write_env(env: dict) -> None:
    with open(ENV_FILE, "w", encoding="utf-8") as f:
        f.write("# Written by docker_up.py – read by docker compose\n")
        for k, v in env.items():
            f.write(f"{k}={v}\n")


def compose_cmd() -> list:
    if not shutil.which("docker"):
        sys.exit("Docker is not installed or not on the PATH. Install Docker Desktop (Windows/macOS) or Docker Engine (Linux).")
    if subprocess.run(["docker", "compose", "version"], capture_output=True).returncode == 0:
        return ["docker", "compose"]
    if shutil.which("docker-compose"):
        return ["docker-compose"]
    sys.exit("Docker Compose is not available.")


def compose(*args, capture=False):
    return subprocess.run(compose_cmd() + list(args), cwd=HERE, capture_output=capture, text=True)


def running() -> bool:
    r = compose("ps", "--status", "running", "-q", capture=True)
    return r.returncode == 0 and bool(r.stdout.strip())


def wait_healthy(url: str, seconds: int = 90) -> dict:
    end = time.time() + seconds
    while time.time() < end:
        try:
            with urllib.request.urlopen(url + "/api/health", timeout=2) as r:
                return json.loads(r.read())
        except Exception:
            time.sleep(1)
    return {}


def lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("10.255.255.255", 1))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def main():
    ap = argparse.ArgumentParser(description="Start System-Kanban in Docker on a free, rarely used port")
    ap.add_argument("--port", type=int, help=f"preferred host port (default {DEFAULT_PORT})")
    ap.add_argument("--network", action="store_true", help="reachable from other computers (binds 0.0.0.0)")
    ap.add_argument("--token", help="set an access token (stored in .env)")
    ap.add_argument("--stop", action="store_true", help="stop the container; the data volume is kept")
    ap.add_argument("--logs", action="store_true", help="show the server log")
    ap.add_argument("--no-browser", action="store_true")
    ap.add_argument("--dry-run", action="store_true", help="only select the port and write .env")
    args = ap.parse_args()

    if args.stop:
        compose("down")
        return
    if args.logs:
        compose("logs", "--tail", "200", "-f")
        return

    env = read_env()
    bind = "0.0.0.0" if args.network else "127.0.0.1"
    if args.token is not None:
        env["SK_ACCESS_TOKEN"] = args.token

    if not args.dry_run and running() and env.get("SK_PORT") and not args.port and env.get("SK_BIND", "127.0.0.1") == bind:
        port = int(env["SK_PORT"])
        print("System-Kanban is already running.")
    else:
        if not args.dry_run and running():
            compose("down")
        preferred = args.port or int(env.get("SK_PORT", DEFAULT_PORT))
        port = find_port(bind, preferred)
        if port != preferred:
            print(f"Port {preferred} is in use, using {port}.")
        env.update({"SK_PORT": str(port), "SK_BIND": bind})
        write_env(env)
        if args.dry_run:
            print(f"Selected port {port} (bind {bind}); .env written.")
            return
        print(f"Starting System-Kanban in Docker on port {port} …")
        if compose("up", "-d", "--build").returncode != 0:
            sys.exit("docker compose failed (see output above). Is Docker Desktop running?")

    with open(PORT_FILE, "w") as f:
        f.write(str(port))
    url = f"http://localhost:{port}"
    health = wait_healthy(url)
    if not health:
        sys.exit(f"The server did not answer at {url}. Check the log with: python docker_up.py --logs")
    print("\n  System-Kanban is running in Docker")
    print(f"  Open:   {url}")
    if bind == "0.0.0.0":
        print(f"  Network: http://{lan_ip()}:{port}")
    print(f"  API:    {url}/api/docs")
    print(f"  MCP:    {url}/mcp")
    print(f"  Data:   Docker volume 'kanban-data' (kept when the container is stopped)")
    print(f"  Access: {'protected by access token' if health.get('auth') else 'open, only on this computer' if bind != '0.0.0.0' else 'open in the network – consider --token'}")
    print("  Stop:   python docker_up.py --stop\n")
    if not args.no_browser:
        webbrowser.open(url)


if __name__ == "__main__":
    main()
