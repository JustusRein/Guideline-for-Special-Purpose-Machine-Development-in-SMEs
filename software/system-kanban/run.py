#!/usr/bin/env python3
"""Start System-Kanban.

Checks which port is free, starts the web server on it, and opens the browser.

    python run.py                    # first free port from 28780 on, only on this computer
    python run.py --network          # reachable from other computers in the company network
    python run.py --port 9000        # preferred port (the next free one is used if it is taken)
    python run.py --data D:\\Kanban   # folder for database and files

Environment variables (see README): SK_DATA_DIR, SK_ACCESS_TOKEN, SK_PORT, SK_LLM_BASE_URL, SK_LLM_MODEL, SK_LLM_API_KEY
"""
import argparse
import os
import socket
import sys
import threading
import time
import webbrowser

HERE = os.path.dirname(os.path.abspath(__file__))


def port_free(host: str, port: int) -> bool:
    """True if nothing listens on the port and it can be bound."""
    probe = "127.0.0.1" if host in ("0.0.0.0", "") else host
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.3)
        if s.connect_ex((probe, port)) == 0:  # something already answers there
            return False
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        try:
            s.bind((host, port))
            return True
        except OSError:
            return False


def find_port(host: str, preferred: int, tries: int = 100) -> int:
    for p in range(preferred, preferred + tries):
        if port_free(host, p):
            return p
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:  # let the OS choose
        s.bind((host, 0))
        return s.getsockname()[1]


def lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("10.255.255.255", 1))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def main():
    ap = argparse.ArgumentParser(description="Start System-Kanban")
    ap.add_argument("--port", type=int, default=int(os.environ.get("SK_PORT", "28780")), help="preferred port (default 28780, rarely used)")
    ap.add_argument("--network", action="store_true", help="listen on all network interfaces (company network)")
    ap.add_argument("--host", default=None, help="explicit host address to listen on")
    ap.add_argument("--data", default=None, help="folder for the database and uploaded files")
    ap.add_argument("--no-browser", action="store_true", help="do not open the browser")
    args = ap.parse_args()

    try:
        import uvicorn  # noqa: F401
        import fastapi  # noqa: F401
        import multipart  # noqa: F401
    except ImportError:
        sys.exit("Missing packages. Install them with:\n    pip install -r requirements.txt")

    if args.data:
        os.environ["SK_DATA_DIR"] = os.path.abspath(args.data)
    os.environ.setdefault("SK_DATA_DIR", os.path.join(HERE, "data"))
    host = args.host or ("0.0.0.0" if args.network else "127.0.0.1")
    port = find_port(host, args.port)

    sys.path.insert(0, HERE)
    import uvicorn
    from app import db, ai

    db.get_con()
    url = f"http://localhost:{port}"
    print("\n  System-Kanban is running")
    if port != args.port:
        print(f"  (port {args.port} is in use, using {port} instead)")
    print(f"  Open:     {url}")
    if host == "0.0.0.0":
        print(f"  Network:  http://{lan_ip()}:{port}")
    print(f"  API:      {url}/api/docs")
    print(f"  MCP:      {url}/mcp   (for AI tools, see README)")
    print(f"  Data:     {db.storage_info()['data_dir']}")
    print(f"  Access:   {'protected by SK_ACCESS_TOKEN' if os.environ.get('SK_ACCESS_TOKEN') else 'open (no access token set)'}")
    print(f"  Assistant: {'enabled (' + os.environ.get('SK_LLM_MODEL', '') + ')' if ai.llm_configured() else 'not configured (optional)'}")
    print("  Stop with Ctrl+C\n")

    # remember the port for the MCP bridge and scripts
    try:
        with open(os.path.join(os.environ["SK_DATA_DIR"], "port.txt"), "w") as f:
            f.write(str(port))
    except OSError:
        pass

    if not args.no_browser:
        threading.Thread(target=lambda: (time.sleep(1.2), webbrowser.open(url)), daemon=True).start()
    uvicorn.run("app.main:app", host=host, port=port, log_level="warning", proxy_headers=True)


if __name__ == "__main__":
    main()
