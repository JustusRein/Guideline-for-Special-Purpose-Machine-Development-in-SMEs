import os
import tempfile

import pytest
from fastapi.testclient import TestClient

from app import db
from app.main import app


@pytest.fixture()
def client():
    d = tempfile.mkdtemp()
    db.reset_for_tests(os.path.join(d, "t.sqlite3"), os.path.join(d, "uploads"))
    return TestClient(app)


def make(client, **kw):
    body = {"name": "Bottle cap assembly", "template": "guideline", "subsystems": ["Feeder", "Gripper"]}
    body.update(kw)
    r = client.post("/api/boards", json=body, headers={"X-User": "Tester"})
    assert r.status_code == 201, r.text
    return r.json()


def test_guideline_template_structure(client):
    b = make(client)
    names = [c["name"] for c in b["columns"]]
    assert names == ["Bottle cap assembly", "Feeder", "Gripper", "Tags"]
    assert b["columns"][0]["is_overall"] == 1
    keys = {t["key"] for t in b["tags"]}
    assert {"task", "submodule", "complete_assembly", "waiting_approval", "rejected"} <= keys
    tag_cards = [c for c in b["cards"] if c["column_id"] == b["columns"][3]["id"]]
    assert len(tag_cards) == len(b["tags"])  # one explanation card per tag (Fig. E.5)
    first = [c for c in b["cards"] if c["column_id"] == b["columns"][1]["id"]]
    assert first[0]["kind"] == "submodule" and first[0]["title"] == "Feeder"
    assert first[1]["versions"][0]["version"] == "1.0"


def test_german_tags(client):
    b = make(client, language="de")
    assert any(t["name"] == "Warte auf Freigabe" for t in b["tags"])
    assert b["cards"][0]["kind"] == "overall"


def test_card_crud_move_and_docs(client):
    b = make(client)
    feeder, gripper = b["columns"][1]["id"], b["columns"][2]["id"]
    task = next(t["id"] for t in b["tags"] if t["key"] == "task")
    r = client.post(f"/api/boards/{b['id']}/cards", json={"column_id": feeder, "title": "Vibratory bowl", "tags": [task]})
    assert r.status_code == 201
    cid = r.json()["id"]
    r = client.patch(f"/api/cards/{cid}", json={
        "concept": "Separate caps with a vibratory bowl.", "status": "completed", "assignees": ["Ana"],
        "iterations": [{"date": "2026-01-01", "author": "Ana", "text": "Tested two bowl sizes."}],
        "versions": [{"version": "1.0", "date": "2026-02-01", "text": "Bowl 300 mm."}],
        "checklist": [{"text": "Order bowl", "done": True}]})
    card = r.json()
    assert card["progress"] == 100 and card["tags"] == [task]
    r = client.post(f"/api/cards/{cid}/move", json={"column_id": gripper, "position": 0})
    assert r.json()["column_id"] == gripper and r.json()["position"] == 1  # submodule card stays on top
    md = client.get(f"/api/boards/{b['id']}/documentation.md").text
    assert "## 3 Gripper" in md and "### 3.1 Vibratory bowl" in md and "**Version 1.0**" in md
    ctx = client.get(f"/api/boards/{b['id']}/context.md").text
    assert "Subsystem: Gripper" in ctx and "released version 1.0" in ctx
    csv = client.get(f"/api/boards/{b['id']}/export.csv").text
    assert "Vibratory bowl" in csv
    acts = client.get(f"/api/boards/{b['id']}/activity", params={"card_id": cid}).json()
    assert {a["action"] for a in acts} >= {"card.created", "card.updated", "card.moved"}


def test_validation(client):
    b = make(client)
    col = b["columns"][1]["id"]
    assert client.post(f"/api/boards/{b['id']}/cards", json={"column_id": col, "title": "x", "status": "done"}).status_code == 422
    assert client.delete(f"/api/columns/{b['columns'][0]['id']}").status_code == 400


def test_column_rename_keeps_submodule_card(client):
    b = make(client)
    col = b["columns"][1]
    client.patch(f"/api/columns/{col['id']}", json={"name": "Cap feeder"})
    full = client.get(f"/api/boards/{b['id']}").json()
    assert any(c["title"] == "Cap feeder" and c["kind"] == "submodule" for c in full["cards"])


def test_reorder_keeps_overall_first(client):
    b = make(client)
    ids = [c["id"] for c in b["columns"]]
    r = client.post(f"/api/boards/{b['id']}/columns/reorder", json={"ids": [ids[2], ids[0], ids[1], ids[3]]})
    assert r.json()["ids"] == [ids[0], ids[2], ids[1], ids[3]]


def test_attachments(client):
    b = make(client)
    cid = b["cards"][-1]["id"]
    r = client.post(f"/api/cards/{cid}/attachments", files={"file": ("drawing.pdf", b"%PDF-1.4 test", "application/pdf")})
    assert r.status_code == 201
    aid = r.json()["id"]
    assert client.get(f"/api/attachments/{aid}").content == b"%PDF-1.4 test"
    assert client.delete(f"/api/attachments/{aid}").status_code == 204


def test_export_import_roundtrip(client):
    b = make(client, template="example")
    data = client.get(f"/api/boards/{b['id']}/export.json").json()
    r = client.post("/api/import", json=data)
    assert r.status_code == 201
    nb = r.json()
    assert len(nb["cards"]) == len(b["cards"]) and len(nb["columns"]) == len(b["columns"])
    walls = next(c for c in nb["cards"] if c["title"] == "Walls for m-enclosure")
    assert walls["checklist"] and walls["iterations"] and len(walls["tags"]) == 1 and len(walls["links"]) == 4


def test_access_token(monkeypatch, client):
    import app.main as m
    monkeypatch.setattr(m, "ACCESS_TOKEN", "s3cret")
    assert client.get("/api/boards").status_code == 401
    assert client.get("/api/boards", headers={"Authorization": "Bearer s3cret"}).status_code == 200
    assert client.get("/api/health").status_code == 200


def test_german_example(client):
    r = client.post("/api/boards", json={"name": "Beispiel", "template": "example", "language": "de"})
    b = r.json()
    assert [c["name"] for c in b["columns"]][:2] == ["Gehäuse für AM-Prüfstand", "Gehäuse für AM-Maschine"]
    assert len(b["cards"]) == 10 and len(b["requirements"]) == 8
    walls = next(c for c in b["cards"] if c["title"] == "Wände für M-Gehäuse")
    assert walls["checklist"][0]["text"] == "Wände konstruieren"
