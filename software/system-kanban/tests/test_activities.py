"""Guideline activities A (ideas), C (functions), D (structure), F (customization) and the Portuguese language."""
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


@pytest.mark.parametrize("lang,tag,heading", [("en", "Task", "Function analysis"), ("de", "Task", "Funktionsanalyse"),
                                              ("pt", "Tarefa", "Análise de funções")])
def test_example_in_three_languages(client, lang, tag, heading):
    b = client.post("/api/boards", json={"name": "x", "template": "example", "language": lang}).json()
    assert b["language"] == lang and b["tags"][0]["name"] == tag
    assert len(b["functions"]) == 14 and len(b["ideas"]) == 5 and len(b["morph"]) == 3
    ids = {c["id"] for c in b["columns"]}
    assert all(i["a"] in ids and i["b"] in ids for i in b["interfaces"])
    assigned = {f for c in b["columns"] for f in c["function_ids"]}
    assert {"f1a", "f2a", "f4b"} <= assigned
    md = client.get(f"/api/boards/{b['id']}/documentation.md?download=false").text
    assert f"## {heading}" in md


def test_patch_activity_fields_and_column_functions(client):
    b = client.post("/api/boards", json={"name": "Cap station", "subsystems": ["Feeder", "Gripper"]}).json()
    fns = [{"id": "a", "parent": "", "kind": "main", "name": "Assemble caps"}, {"id": "b", "parent": "a", "kind": "sub", "name": "Separate caps"}]
    r = client.patch(f"/api/boards/{b['id']}", json={"functions": fns, "settings": {"wip_limit": 3, "allocation": "scrumban"},
                                                       "ideas": [{"id": "i", "title": "Vibratory bowl", "status": "selected"}],
                                                       "req_checklist": {"geometry": True}})
    assert r.status_code == 200 and r.json()["functions"][1]["parent"] == "a"
    col = b["columns"][1]
    r = client.patch(f"/api/columns/{col['id']}", json={"function_ids": ["b"], "discipline": "Mechanics"})
    assert r.json()["function_ids"] == ["b"] and r.json()["discipline"] == "Mechanics"
    client.patch(f"/api/boards/{b['id']}", json={"interfaces": [{"id": "x", "a": col["id"], "b": b["columns"][2]["id"], "type": "mechanical", "description": "Flange"}]})
    full = client.get(f"/api/boards/{b['id']}").json()
    assert full["settings"]["wip_limit"] == 3 and full["req_checklist"] == {"geometry": True}
    md = client.get(f"/api/boards/{b['id']}/documentation.md?download=false").text
    assert "Separate caps" in md and "Feeder ↔ Gripper" in md and "Vibratory bowl" in md
    ctx = client.get(f"/api/boards/{b['id']}/context.md").text
    assert "Function analysis" in ctx
    assert client.patch(f"/api/boards/{b['id']}", json={"language": "fr"}).status_code == 422


def test_export_import_keeps_activities(client):
    b = client.post("/api/boards", json={"name": "x", "template": "example", "language": "de"}).json()
    data = client.get(f"/api/boards/{b['id']}/export.json").json()
    nb = client.post("/api/import", json=data).json()
    assert nb["language"] == "de" and len(nb["functions"]) == 14
    names = {c["id"]: c["name"] for c in nb["columns"]}
    assert [names[i["a"]] for i in nb["interfaces"]] == [names[i["a"]] for i in nb["interfaces"]]
    assert nb["columns"][1]["function_ids"] == b["columns"][1]["function_ids"]


def test_company_template(client):
    b = client.post("/api/boards", json={"name": "x", "template": "example"}).json()
    t = client.post(f"/api/boards/{b['id']}/save-template", json={"name": "Our machines"}).json()
    assert [x["name"] for x in client.get("/api/templates").json()] == ["Our machines"]
    nb = client.post("/api/boards", json={"name": "New machine", "template": f"company:{t['id']}"}).json()
    assert nb["name"] == "New machine" and len(nb["requirements"]) == len(b["requirements"])
    assert all(c["kind"] in ("overall", "submodule") for c in nb["cards"]) and nb["ideas"] == []
    assert client.delete(f"/api/templates/{t['id']}").status_code == 204
