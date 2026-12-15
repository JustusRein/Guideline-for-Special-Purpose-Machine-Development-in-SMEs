import io
import json
import os
import socket
import tempfile
import threading
import zipfile
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest
from fastapi.testclient import TestClient

from app import db
from app.main import app


@pytest.fixture()
def client():
    d = tempfile.mkdtemp()
    db.reset_for_tests(os.path.join(d, "t.sqlite3"), os.path.join(d, "uploads"))
    return TestClient(app)


def example(client):
    return client.post("/api/boards", json={"name": "Example", "template": "example"}).json()


def test_requirements_numbering_and_context(client):
    b = client.post("/api/boards", json={"name": "P", "template": "guideline", "subsystems": ["A"]}).json()
    r1 = client.post(f"/api/boards/{b['id']}/requirements", json={"title": "Timeframe", "category": "non_technical"}).json()
    r2 = client.post(f"/api/boards/{b['id']}/requirements", json={"title": "Size", "value": "< 1 m"}).json()
    r3 = client.post(f"/api/boards/{b['id']}/requirements", json={"title": "Costs", "category": "non_technical"}).json()
    assert (r1["code"], r2["code"], r3["code"]) == ("A", "1", "B")
    assert client.post(f"/api/boards/{b['id']}/requirements", json={"title": "x", "binding": "maybe"}).status_code == 422
    client.patch(f"/api/boards/{b['id']}", json={"task_definition": "Build a cap station."})
    ctx = client.get(f"/api/boards/{b['id']}/context.md").text
    assert "Build a cap station." in ctx and "- 1 [technical, F] Size" in ctx
    md = client.get(f"/api/boards/{b['id']}/documentation.md").text
    assert "## 0 Task and requirements" in md and "| A | Timeframe |" in md
    assert "<table>" in client.get(f"/api/boards/{b['id']}/documentation.html").text


def test_zip_backup_roundtrip_with_files(client):
    b = example(client)
    assert b["task_definition"] and len(b["requirements"]) == 8
    cid = next(c["id"] for c in b["cards"] if c["title"] == "Walls for m-enclosure")
    client.post(f"/api/cards/{cid}/attachments", files={"file": ("wall.step", b"ISO-10303-21;", "application/step")})
    z = client.get(f"/api/boards/{b['id']}/backup.zip").content
    names = zipfile.ZipFile(io.BytesIO(z)).namelist()
    assert "board.json" in names and "documentation.md" in names and any(n.endswith("wall.step") for n in names)
    nb = client.post("/api/import/zip", files={"file": ("b.zip", z, "application/zip")}).json()
    walls = next(c for c in nb["cards"] if c["title"] == "Walls for m-enclosure")
    step = next(a for a in walls["attachments"] if a["filename"] == "wall.step")
    assert client.get(f"/api/attachments/{step['id']}").content == b"ISO-10303-21;"
    assert len(nb["requirements"]) == 8 and nb["task_definition"] == b["task_definition"]
    st = client.get("/api/storage").json()
    assert st["upload_files"] == 22


def rpc(client, method, params=None, i=1):
    r = client.post("/mcp", json={"jsonrpc": "2.0", "id": i, "method": method, "params": params or {}})
    assert r.status_code == 200, r.text
    return r.json()


def test_mcp_tools(client):
    b = example(client)
    init = rpc(client, "initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "t"}})
    assert init["result"]["serverInfo"]["name"] == "system-kanban"
    assert client.post("/mcp", json={"jsonrpc": "2.0", "method": "notifications/initialized"}).status_code == 202
    tools = {t["name"] for t in rpc(client, "tools/list")["result"]["tools"]}
    assert {"get_project_context", "create_card", "add_iteration", "add_requirement"} <= tools
    call = lambda n, a: rpc(client, "tools/call", {"name": n, "arguments": a})["result"]
    assert "Subsystem: Enclosure door" in call("get_project_context", {"board_id": b["id"]})["content"][0]["text"]
    res = call("create_card", {"board_id": b["id"], "subsystem": "enclosure door", "title": "Door seal", "concept": "Silicone seal",
                               "checklist": ["Select profile"]})
    assert not res["isError"] and "Created card" in res["content"][0]["text"]
    card = next(c for c in client.get(f"/api/boards/{b['id']}").json()["cards"] if c["title"] == "Door seal")
    assert call("add_iteration", {"card_id": card["id"], "text": "Tested EPDM"})["isError"] is False
    res = call("update_card", {"card_id": card["id"], "status": "completed", "check_items": ["Select profile"],
                               "release_version": {"version": "1.0", "text": "EPDM seal"}, "tags": ["Task", "Testing"]})
    assert not res["isError"]
    c = client.get(f"/api/cards/{card['id']}").json()
    assert c["status"] == "completed" and c["checklist"][0]["done"] and c["versions"][0]["text"] == "EPDM seal" and len(c["tags"]) == 2
    assert call("create_card", {"board_id": b["id"], "subsystem": "Roof", "title": "x"})["isError"] is True
    assert "Added requirement 6" in call("add_requirement", {"board_id": b["id"], "title": "Noise", "value": "< 60 dB"})["content"][0]["text"]
    acts = client.get(f"/api/boards/{b['id']}/activity", params={"card_id": card["id"]}).json()
    assert acts[0]["actor"] == "AI assistant (MCP)"
    res = rpc(client, "resources/read", {"uri": f"systemkanban://boards/{b['id']}/context"})
    assert "Project context" in res["result"]["contents"][0]["text"]
    assert rpc(client, "nope")["error"]["code"] == -32601


def test_assistant_with_openai_compatible_server(client, monkeypatch):
    seen = {}

    class H(BaseHTTPRequestHandler):
        def do_POST(self):
            seen["body"] = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            out = json.dumps({"choices": [{"message": {"content": "The door seal is open."}}]}).encode()
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(out)

        def log_message(self, *a):
            pass

    srv = HTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = example(client)
    assert client.post(f"/api/boards/{b['id']}/assistant", json={"question": "?"}).status_code == 400
    monkeypatch.setenv("SK_LLM_BASE_URL", f"http://127.0.0.1:{srv.server_port}/v1")
    monkeypatch.setenv("SK_LLM_MODEL", "test-model")
    r = client.post(f"/api/boards/{b['id']}/assistant", json={"question": "What is open?", "history": [{"role": "user", "content": "hi"}]})
    assert r.json()["answer"] == "The door seal is open."
    assert seen["body"]["model"] == "test-model" and "Subsystem: Enclosure door" in seen["body"]["messages"][0]["content"]
    assert client.get("/api/health").json()["assistant"] is True
    srv.shutdown()


def test_free_port_selection():
    import run
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0)); s.listen()
        busy = s.getsockname()[1]
        assert run.port_free("127.0.0.1", busy) is False
        assert run.find_port("127.0.0.1", busy) != busy


def test_docker_starter_port_selection(tmp_path, monkeypatch):
    import docker_up
    monkeypatch.setattr(docker_up, "ENV_FILE", str(tmp_path / ".env"))
    with socket.socket() as s:
        s.bind(("127.0.0.1", 28780)); s.listen()
        port = docker_up.find_port("127.0.0.1", 28780)
        assert port != 28780 and 28780 < port < 29800
    docker_up.write_env({"SK_PORT": str(port), "SK_BIND": "127.0.0.1", "SK_ACCESS_TOKEN": "x"})
    assert docker_up.read_env() == {"SK_PORT": str(port), "SK_BIND": "127.0.0.1", "SK_ACCESS_TOKEN": "x"}
