"""System-Kanban: a task board whose columns are the subsystems of the system structure.

Run with:  uvicorn app.main:app --host 0.0.0.0 --port 8000
The interactive API documentation is served at /api/docs.
"""
import csv
import hashlib
import hmac
import io
import json
import os
import secrets
import threading
import urllib.parse
import urllib.request
import uuid
import zipfile
from typing import Any, Dict, List, Optional

from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, PlainTextResponse, RedirectResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import db
from .docs import board_to_markdown, board_to_html, board_to_context
from .templates import DEFAULT_SETTINGS, EXAMPLE, TEXT, example, tag_rows

VERSION = "0.1.0"
ACCESS_TOKEN = os.environ.get("SK_ACCESS_TOKEN", "")
MAX_UPLOAD_MB = int(os.environ.get("SK_MAX_UPLOAD_MB", "50"))
STATIC = os.path.join(os.path.dirname(__file__), "static")

app = FastAPI(
    title="SME Development Guideline App with System-Kanban",
    version=VERSION,
    description="Open-source project tool for the guideline for special-purpose machinery development in SMEs "
                "(activities A to F), with the System-Kanban: columns are subsystems, tags carry the status, cards carry the documentation.",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)

STATUSES = ("not_started", "in_progress", "completed")
LANGS = ("en", "de", "pt")
PRIORITIES = ("low", "medium", "high", "urgent")
KINDS = ("overall", "submodule", "element")


# --------------------------------------------------------------------------- auth
def check_auth(request: Request):
    """Optional shared access token (set SK_ACCESS_TOKEN). For SSO, run behind a reverse proxy."""
    if not ACCESS_TOKEN:
        return
    supplied = request.cookies.get("sk_token", "")
    auth = request.headers.get("authorization", "")
    if auth.lower().startswith("bearer "):
        supplied = auth[7:]
    if not hmac.compare_digest(supplied.encode(), ACCESS_TOKEN.encode()):
        raise HTTPException(401, "Missing or invalid access token")


def actor(request: Request) -> str:
    """Display name sent by the browser (X-User). Use a reverse proxy for real authentication."""
    return urllib.parse.unquote(request.headers.get("x-user") or "").strip()[:80]


# --------------------------------------------------------------------------- models
class BoardIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: str = ""
    template: str = Field("guideline", description="guideline | empty | example | company:<template id>")
    subsystems: List[str] = Field(default_factory=list, description="Column names from the system structure")
    language: str = Field("en", description="Language of default tags and template texts: en | de | pt")


class BoardPatch(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    doc_link: Optional[str] = None
    task_definition: Optional[str] = None
    context_notes: Optional[str] = None
    archived: Optional[bool] = None
    language: Optional[str] = None
    ideas: Optional[List[Dict[str, Any]]] = Field(None, description="Activity A: ideas with technique and status")
    functions: Optional[List[Dict[str, Any]]] = Field(None, description="Activity C: function tree (id, parent, name, note)")
    interfaces: Optional[List[Dict[str, Any]]] = Field(None, description="Activity D: interfaces between subsystems")
    morph: Optional[List[Dict[str, Any]]] = Field(None, description="Activity A: morphological box (function, options, chosen)")
    req_checklist: Optional[Dict[str, Any]] = Field(None, description="Activity B: state of the requirements checklist")
    settings: Optional[Dict[str, Any]] = Field(None, description="Activity F: enabled activities, WIP limit, task allocation")


class ColumnIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: str = ""
    create_submodule_card: bool = True


class ColumnPatch(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    discipline: Optional[str] = None
    function_ids: Optional[List[str]] = Field(None, description="Functions of the function analysis assigned to this subsystem")


class TemplateIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: str = ""
    include_cards: bool = False


class ReorderIn(BaseModel):
    ids: List[int]


class CardIn(BaseModel):
    column_id: int
    title: str = Field(..., min_length=1, max_length=300)
    kind: str = "element"
    tags: List[int] = Field(default_factory=list)
    status: str = "not_started"
    priority: str = "medium"
    summary: str = ""
    position: Optional[int] = None


class CardPatch(BaseModel):
    title: Optional[str] = None
    kind: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    progress: Optional[int] = Field(None, ge=0, le=100)
    start_date: Optional[str] = None
    due_date: Optional[str] = None
    assignees: Optional[List[str]] = None
    summary: Optional[str] = None
    concept: Optional[str] = None
    iterations: Optional[list] = None
    versions: Optional[list] = None
    checklist: Optional[list] = None
    links: Optional[list] = None
    doc_link: Optional[str] = None
    tags: Optional[List[int]] = None


class MoveIn(BaseModel):
    column_id: int
    position: int = Field(..., ge=0)


class TagIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    color: str = "#64748b"
    description: str = ""


class TagPatch(BaseModel):
    name: Optional[str] = None
    color: Optional[str] = None
    description: Optional[str] = None


class RequirementIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=300)
    category: str = Field("technical", description="technical | non_technical")
    binding: str = Field("fixed", description="fixed (mandatory) | desired (wish)")
    value: str = ""
    priority: str = "medium"
    criticality: str = ""
    stakeholder: str = ""
    note: str = ""
    fulfillment: str = ""
    code: str = ""


class RequirementPatch(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    binding: Optional[str] = None
    value: Optional[str] = None
    priority: Optional[str] = None
    criticality: Optional[str] = None
    stakeholder: Optional[str] = None
    note: Optional[str] = None
    fulfillment: Optional[str] = None
    code: Optional[str] = None


class AssistantIn(BaseModel):
    question: str = Field(..., min_length=1, max_length=4000)
    history: list = Field(default_factory=list)


class WebhookIn(BaseModel):
    url: str = Field(..., pattern=r"^https?://")
    secret: str = ""


# --------------------------------------------------------------------------- helpers
def one(con, sql, *args):
    row = con.execute(sql, args).fetchone()
    if row is None:
        raise HTTPException(404, "Not found")
    return row


def log(con, board_id, card_id, action, detail, who):
    con.execute("INSERT INTO activity(board_id, card_id, action, detail, actor, at) VALUES (?,?,?,?,?,?)",
                (board_id, card_id, action, detail[:500], who, db.now()))
    con.execute("UPDATE boards SET updated_at=? WHERE id=?", (db.now(), board_id))


def fire_webhooks(board_id: int, event: str, payload: dict):
    """Send the event to all active webhooks of the board (fire and forget)."""
    con = db.get_con()
    hooks = con.execute("SELECT url, secret FROM webhooks WHERE board_id=? AND active=1", (board_id,)).fetchall()
    if not hooks:
        return
    body = json.dumps({"event": event, "board_id": board_id, "data": payload, "at": db.now()}).encode()

    def send(url, secret):
        req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json",
                                                               "X-SystemKanban-Event": event})
        if secret:
            req.add_header("X-SystemKanban-Signature",
                           "sha256=" + hmac.new(secret.encode(), body, hashlib.sha256).hexdigest())
        try:
            urllib.request.urlopen(req, timeout=5).read()
        except Exception:
            pass

    for h in hooks:
        threading.Thread(target=send, args=(h["url"], h["secret"]), daemon=True).start()


def card_tags(con, card_id):
    return [r[0] for r in con.execute("SELECT tag_id FROM card_tags WHERE card_id=?", (card_id,))]


def card_dict(con, row):
    c = db.row_to_card(row)
    c["tags"] = card_tags(con, c["id"])
    c["attachments"] = [dict(a) for a in con.execute(
        "SELECT id, filename, mime, size, uploaded_by, uploaded_at FROM attachments WHERE card_id=? ORDER BY id", (c["id"],))]
    return c


def set_tags(con, board_id, card_id, tag_ids):
    valid = {r[0] for r in con.execute("SELECT id FROM tags WHERE board_id=?", (board_id,))}
    con.execute("DELETE FROM card_tags WHERE card_id=?", (card_id,))
    for t in tag_ids:
        if t in valid:
            con.execute("INSERT OR IGNORE INTO card_tags(card_id, tag_id) VALUES (?,?)", (card_id, t))


def renumber(con, column_id):
    ids = [r[0] for r in con.execute("SELECT id FROM cards WHERE column_id=? ORDER BY position, id", (column_id,))]
    for i, cid in enumerate(ids):
        con.execute("UPDATE cards SET position=? WHERE id=?", (i, cid))
    return ids


def insert_card(con, board_id, column_id, data, tag_ids, position=None):
    ts = db.now()
    if position is None:
        position = con.execute("SELECT COALESCE(MAX(position)+1,0) FROM cards WHERE column_id=?", (column_id,)).fetchone()[0]
    cur = con.execute(
        """INSERT INTO cards(board_id, column_id, title, kind, position, status, priority, progress, start_date, due_date,
           assignees, summary, concept, iterations, versions, checklist, links, doc_link, created_at, updated_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (board_id, column_id, data["title"], data.get("kind", "element"), position,
         data.get("status", "not_started"), data.get("priority", "medium"), int(data.get("progress", 0)),
         data.get("start_date", ""), data.get("due_date", ""), json.dumps(data.get("assignees", [])),
         data.get("summary", ""), data.get("concept", ""), json.dumps(data.get("iterations", [])),
         json.dumps(data.get("versions", [])), json.dumps(data.get("checklist", [])),
         json.dumps(data.get("links", [])), data.get("doc_link", ""), ts, ts))
    cid = cur.lastrowid
    set_tags(con, board_id, cid, tag_ids)
    return cid


def insert_column(con, board_id, name, is_overall=False, description=""):
    pos = con.execute("SELECT COALESCE(MAX(position)+1,0) FROM columns WHERE board_id=?", (board_id,)).fetchone()[0]
    return con.execute("INSERT INTO columns(board_id, name, description, position, is_overall) VALUES (?,?,?,?,?)",
                       (board_id, name, description, pos, int(is_overall))).lastrowid


def tag_ids_by_key(con, board_id):
    return {r["key"]: r["id"] for r in con.execute("SELECT id, key FROM tags WHERE board_id=?", (board_id,)) if r["key"]}


EXAMPLE_DIR = os.path.join(os.path.dirname(__file__), "example")


def _rel_date(v):
    """'d+7' -> date 7 days from today (keeps the example board current)."""
    from datetime import date, timedelta
    if isinstance(v, str) and v[:2] in ("d+", "d-"):
        return (date.today() + timedelta(days=int(v[1:]))).isoformat()
    return v


def _build_example(con, bid, keys, who, ts, lang="en"):
    EXAMPLE = example(lang)
    con.execute("UPDATE boards SET task_definition=?, context_notes=?, ideas=?, functions=?, interfaces=?, morph=?, req_checklist=? WHERE id=?",
                (EXAMPLE["task_definition"], EXAMPLE["context_notes"],
                 *[json.dumps(EXAMPLE.get(k, e), ensure_ascii=False) for k, e in
                   (("ideas", []), ("functions", []), ("interfaces", []), ("morph", []), ("req_checklist", {}))], bid))
    counters = {"technical": 0, "non_technical": 0}
    for pos, (cat, title, binding, value, prio, crit, stake, note) in enumerate(EXAMPLE["requirements"]):
        counters[cat] += 1
        code = chr(64 + counters[cat]) if cat == "non_technical" else str(counters[cat])
        con.execute(f"INSERT INTO requirements(board_id, {', '.join(REQ_FIELDS)}, position, created_at, updated_at) "
                    f"VALUES (?, {', '.join('?' * len(REQ_FIELDS))}, ?, ?, ?)",
                    (bid, code, cat, title, binding, value, prio, crit, stake, note, "", pos, ts, ts))
    os.makedirs(db.UPLOAD_DIR, exist_ok=True)
    col_ids = []
    for ci, (col_name, overall, cards) in enumerate(EXAMPLE["columns"]):
        col = insert_column(con, bid, col_name, overall)
        col_ids.append(col)
        extra = EXAMPLE.get("column_extra", [{}] * 99)[ci]
        con.execute("UPDATE columns SET function_ids=?, discipline=? WHERE id=?",
                    (json.dumps(extra.get("function_ids", [])), extra.get("discipline", ""), col))
        for c in cards:
            c = dict(c)
            for k in ("start_date", "due_date"):
                c[k] = _rel_date(c.get(k, ""))
            c["iterations"] = [{**i, "date": _rel_date(i["date"])} for i in c.get("iterations", [])]
            c["versions"] = [{**v, "date": _rel_date(v["date"])} for v in c.get("versions", [])]
            cid = insert_card(con, bid, col, c, [keys[k] for k in c.get("tags", []) if k in keys])
            img = c.get("image")
            if img and os.path.exists(os.path.join(EXAMPLE_DIR, img)):
                stored = uuid.uuid4().hex
                with open(os.path.join(EXAMPLE_DIR, img), "rb") as src, open(os.path.join(db.UPLOAD_DIR, stored), "wb") as dst:
                    data = src.read()
                    dst.write(data)
                con.execute("INSERT INTO attachments(card_id, filename, stored_name, mime, size, uploaded_by, uploaded_at) VALUES (?,?,?,?,?,?,?)",
                            (cid, f"{TEXT[lang]['cad_image']} {img}", stored, "image/png", len(data), who, ts))
    ifs = [dict(i, a=col_ids[i["a"]], b=col_ids[i["b"]]) for i in EXAMPLE.get("interfaces", [])]
    con.execute("UPDATE boards SET interfaces=? WHERE id=?", (json.dumps(ifs, ensure_ascii=False), bid))


def build_board(con, body: BoardIn, who: str) -> int:
    lang = body.language if body.language in LANGS else "en"
    tx = TEXT[lang]
    ts = db.now()
    name, desc = body.name, body.description
    if body.template == "example" and not desc:
        desc = example(lang)["description"]
    bid = con.execute("INSERT INTO boards(name, description, language, settings, created_at, updated_at) VALUES (?,?,?,?,?,?)",
                      (name, desc, lang, json.dumps(DEFAULT_SETTINGS), ts, ts)).lastrowid
    for t in tag_rows(lang):
        con.execute("INSERT INTO tags(board_id, key, name, color, description, position) VALUES (?,?,?,?,?,?)",
                    (bid, t["key"], t["name"], t["color"], t["description"], t["position"]))
    keys = tag_ids_by_key(con, bid)
    if body.template == "example":
        _build_example(con, bid, keys, who, ts, lang)
    elif body.template == "guideline":
        col = insert_column(con, bid, name, True)
        insert_card(con, bid, col, {"title": name, "kind": "overall", "summary": tx["overall_summary"],
                                    "concept": tx["concept_hint"]},
                    [keys["submodule"], keys["complete_assembly"]])
        subs = [s.strip() for s in body.subsystems if s.strip()] or [f"{tx['submodule']} 1", f"{tx['submodule']} 2"]
        for i, s in enumerate(subs):
            c = insert_column(con, bid, s)
            insert_card(con, bid, c, {"title": s, "kind": "submodule", "summary": tx["submodule_summary"]},
                        [keys["submodule"]])
            if i == 0:
                insert_card(con, bid, c, {"title": tx["element"], "concept": tx["concept_hint"],
                                          "iterations": [{"date": ts[:10], "author": who, "text": tx["iteration_hint"]}],
                                          "versions": [{"version": "1.0", "date": "", "text": tx["version_hint"]}]},
                            [keys["task"]])
        # Column with one explanation card per recommended tag (guideline Fig. E.5)
        tc = insert_column(con, bid, tx["tags_column"])
        for t in tag_rows(lang):
            insert_card(con, bid, tc, {"title": t["name"], "summary": t["description"]}, [keys[t["key"]]])
    else:
        insert_column(con, bid, name, True)
        for s in body.subsystems:
            if s.strip():
                insert_column(con, bid, s.strip())
    log(con, bid, None, "board.created", name, who)
    return bid


def full_board(con, board_id):
    b = db.row_to_board(one(con, "SELECT * FROM boards WHERE id=?", board_id))
    b["columns"] = [db.row_to_column(r) for r in con.execute("SELECT * FROM columns WHERE board_id=? ORDER BY position, id", (board_id,))]
    b["tags"] = [dict(r) for r in con.execute("SELECT * FROM tags WHERE board_id=? ORDER BY position, id", (board_id,))]
    b["cards"] = [card_dict(con, r) for r in con.execute(
        "SELECT * FROM cards WHERE board_id=? ORDER BY column_id, position, id", (board_id,))]
    b["requirements"] = [dict(r) for r in con.execute(
        "SELECT * FROM requirements WHERE board_id=? ORDER BY category, position, id", (board_id,))]
    return b


# --------------------------------------------------------------------------- first start
@app.on_event("startup")
def seed_example():
    """On the very first start, create the example project (3D printer enclosure from the guideline).

    Set SK_SEED_EXAMPLE=0 to start with an empty installation. A marker file prevents the example from being
    created again after it was deleted.
    """
    if os.environ.get("SK_SEED_EXAMPLE", "1") == "0":
        return
    marker = os.path.join(os.path.dirname(os.path.abspath(db.DB_PATH)), ".example-created")
    if os.path.exists(marker):
        return
    lang = os.environ.get("SK_SEED_LANGUAGE", "en")
    with db.tx() as con:
        if con.execute("SELECT COUNT(*) FROM boards").fetchone()[0] == 0:
            build_board(con, BoardIn(name=example(lang)["name"], template="example", language=lang), "System-Kanban")
    try:
        os.makedirs(os.path.dirname(marker), exist_ok=True)
        open(marker, "w").write("The example project was created on the first start.\n")
    except OSError:
        pass


# --------------------------------------------------------------------------- pages
@app.get("/", include_in_schema=False)
def index(request: Request):
    if ACCESS_TOKEN and not hmac.compare_digest(request.cookies.get("sk_token", "").encode(), ACCESS_TOKEN.encode()):
        return RedirectResponse("/login")
    return FileResponse(os.path.join(STATIC, "index.html"))


@app.get("/login", include_in_schema=False)
def login_page():
    return FileResponse(os.path.join(STATIC, "login.html"))


@app.post("/login", include_in_schema=False)
def login(token: str = Form(...)):
    if not ACCESS_TOKEN or not hmac.compare_digest(token.encode(), ACCESS_TOKEN.encode()):
        return RedirectResponse("/login?error=1", status_code=303)
    r = RedirectResponse("/", status_code=303)
    r.set_cookie("sk_token", token, httponly=True, samesite="lax", max_age=60 * 60 * 24 * 30)
    return r


app.mount("/static", StaticFiles(directory=STATIC), name="static")
# PDF files of the guideline (English, German, Portuguese) for the guideline view
GUIDELINE_DIR = os.path.join(os.path.dirname(__file__), "guideline")
os.makedirs(GUIDELINE_DIR, exist_ok=True)
app.mount("/guideline", StaticFiles(directory=GUIDELINE_DIR), name="guideline")


@app.get("/api/health", tags=["meta"])
def health():
    from . import ai
    return {"status": "ok", "version": VERSION, "auth": bool(ACCESS_TOKEN), "assistant": ai.llm_configured()}


@app.get("/api/storage", tags=["meta"], dependencies=[Depends(check_auth)])
def storage():
    """Where the database and the uploaded files are stored, and how much space they use."""
    return db.storage_info()


# --------------------------------------------------------------------------- boards
@app.get("/api/boards", tags=["boards"], dependencies=[Depends(check_auth)])
def list_boards(include_archived: bool = False):
    con = db.get_con()
    rows = con.execute(
        """SELECT b.*, (SELECT COUNT(*) FROM cards c WHERE c.board_id=b.id) AS card_count,
                  (SELECT COUNT(*) FROM columns c WHERE c.board_id=b.id) AS column_count
           FROM boards b WHERE (? OR archived=0) ORDER BY updated_at DESC""", (int(include_archived),))
    return [dict(r) for r in rows]


@app.post("/api/boards", tags=["boards"], status_code=201, dependencies=[Depends(check_auth)])
def create_board(body: BoardIn, request: Request):
    if body.template.startswith("company:"):
        tpl = one(db.get_con(), "SELECT * FROM company_templates WHERE id=?", body.template.split(":", 1)[1])
        data = json.loads(tpl["data"])
        data["board"]["name"] = body.name
        if body.description:
            data["board"]["description"] = body.description
        b = import_data(data, actor(request))
        fire_webhooks(b["id"], "board.created", {"id": b["id"], "name": body.name})
        return b
    with db.tx() as con:
        bid = build_board(con, body, actor(request))
        b = full_board(con, bid)
    fire_webhooks(bid, "board.created", {"id": bid, "name": body.name})
    return b


@app.get("/api/boards/{board_id}", tags=["boards"], dependencies=[Depends(check_auth)])
def get_board(board_id: int):
    return full_board(db.get_con(), board_id)


@app.patch("/api/boards/{board_id}", tags=["boards"], dependencies=[Depends(check_auth)])
def patch_board(board_id: int, body: BoardPatch, request: Request):
    with db.tx() as con:
        one(con, "SELECT id FROM boards WHERE id=?", board_id)
        for k, v in body.model_dump(exclude_none=True).items():
            if k == "language" and v not in LANGS:
                raise HTTPException(422, "language must be en, de or pt")
            if isinstance(v, (list, dict)):
                v = json.dumps(v, ensure_ascii=False)
            con.execute(f"UPDATE boards SET {k}=? WHERE id=?", (int(v) if isinstance(v, bool) else v, board_id))
        con.execute("UPDATE boards SET updated_at=? WHERE id=?", (db.now(), board_id))
        log(con, board_id, None, "board.updated", ", ".join(body.model_dump(exclude_none=True)), actor(request))
        return db.row_to_board(one(con, "SELECT * FROM boards WHERE id=?", board_id))


@app.delete("/api/boards/{board_id}", tags=["boards"], status_code=204, dependencies=[Depends(check_auth)])
def delete_board(board_id: int):
    with db.tx() as con:
        one(con, "SELECT id FROM boards WHERE id=?", board_id)
        for a in con.execute("SELECT a.stored_name FROM attachments a JOIN cards c ON c.id=a.card_id WHERE c.board_id=?",
                             (board_id,)).fetchall():
            _remove_file(a[0])
        con.execute("DELETE FROM boards WHERE id=?", (board_id,))
    return Response(status_code=204)


# --------------------------------------------------------------------------- columns
@app.post("/api/boards/{board_id}/columns", tags=["columns"], status_code=201, dependencies=[Depends(check_auth)])
def create_column(board_id: int, body: ColumnIn, request: Request):
    with db.tx() as con:
        one(con, "SELECT id FROM boards WHERE id=?", board_id)
        cid = insert_column(con, board_id, body.name, False, body.description)
        if body.create_submodule_card:
            keys = tag_ids_by_key(con, board_id)
            insert_card(con, board_id, cid, {"title": body.name, "kind": "submodule", "summary": body.description},
                        [keys["submodule"]] if "submodule" in keys else [])
        log(con, board_id, None, "column.created", body.name, actor(request))
        col = db.row_to_column(one(con, "SELECT * FROM columns WHERE id=?", cid))
    fire_webhooks(board_id, "column.created", col)
    return col


@app.patch("/api/columns/{column_id}", tags=["columns"], dependencies=[Depends(check_auth)])
def patch_column(column_id: int, body: ColumnPatch, request: Request):
    with db.tx() as con:
        col = one(con, "SELECT * FROM columns WHERE id=?", column_id)
        data = body.model_dump(exclude_none=True)
        for k, v in data.items():
            con.execute(f"UPDATE columns SET {k}=? WHERE id=?", (json.dumps(v) if isinstance(v, list) else v, column_id))
        if "name" in data:  # keep the submodule card in step with the column name (guideline E.4)
            con.execute("UPDATE cards SET title=?, updated_at=? WHERE column_id=? AND kind IN ('submodule','overall') AND title=?",
                        (data["name"], db.now(), column_id, col["name"]))
        log(con, col["board_id"], None, "column.updated", data.get("name", col["name"]), actor(request))
        return db.row_to_column(one(con, "SELECT * FROM columns WHERE id=?", column_id))


@app.delete("/api/columns/{column_id}", tags=["columns"], status_code=204, dependencies=[Depends(check_auth)])
def delete_column(column_id: int, request: Request):
    with db.tx() as con:
        col = one(con, "SELECT * FROM columns WHERE id=?", column_id)
        if col["is_overall"]:
            raise HTTPException(400, "The column of the overall system cannot be deleted")
        for a in con.execute("SELECT a.stored_name FROM attachments a JOIN cards c ON c.id=a.card_id WHERE c.column_id=?",
                             (column_id,)).fetchall():
            _remove_file(a[0])
        con.execute("DELETE FROM columns WHERE id=?", (column_id,))
        log(con, col["board_id"], None, "column.deleted", col["name"], actor(request))
    fire_webhooks(col["board_id"], "column.deleted", {"id": column_id})
    return Response(status_code=204)


@app.post("/api/boards/{board_id}/columns/reorder", tags=["columns"], dependencies=[Depends(check_auth)])
def reorder_columns(board_id: int, body: ReorderIn, request: Request):
    with db.tx() as con:
        cols = {r["id"]: r for r in con.execute("SELECT * FROM columns WHERE board_id=?", (board_id,))}
        if set(body.ids) != set(cols):
            raise HTTPException(400, "ids must list every column of the board exactly once")
        overall = [i for i in body.ids if cols[i]["is_overall"]]
        ids = overall + [i for i in body.ids if not cols[i]["is_overall"]]  # overall system stays leftmost
        for pos, cid in enumerate(ids):
            con.execute("UPDATE columns SET position=? WHERE id=?", (pos, cid))
        log(con, board_id, None, "column.reordered", "", actor(request))
    return {"ids": ids}


# --------------------------------------------------------------------------- cards
@app.post("/api/boards/{board_id}/cards", tags=["cards"], status_code=201, dependencies=[Depends(check_auth)])
def create_card(board_id: int, body: CardIn, request: Request):
    _validate(body.kind, body.status, body.priority)
    with db.tx() as con:
        col = one(con, "SELECT * FROM columns WHERE id=? AND board_id=?", body.column_id, board_id)
        data = body.model_dump()
        cid = insert_card(con, board_id, col["id"], data, body.tags)
        if body.position is not None:
            _move(con, cid, col["id"], body.position)
        log(con, board_id, cid, "card.created", body.title, actor(request))
        card = card_dict(con, one(con, "SELECT * FROM cards WHERE id=?", cid))
    fire_webhooks(board_id, "card.created", card)
    return card


@app.get("/api/cards/{card_id}", tags=["cards"], dependencies=[Depends(check_auth)])
def get_card(card_id: int):
    con = db.get_con()
    return card_dict(con, one(con, "SELECT * FROM cards WHERE id=?", card_id))


@app.patch("/api/cards/{card_id}", tags=["cards"], dependencies=[Depends(check_auth)])
def patch_card(card_id: int, body: CardPatch, request: Request):
    data = body.model_dump(exclude_none=True)
    _validate(data.get("kind"), data.get("status"), data.get("priority"))
    with db.tx() as con:
        old = one(con, "SELECT * FROM cards WHERE id=?", card_id)
        tags = data.pop("tags", None)
        for k, v in data.items():
            if k in db.JSON_FIELDS:
                v = json.dumps(v)
            con.execute(f"UPDATE cards SET {k}=? WHERE id=?", (v, card_id))
        if data.get("status") == "completed" and "progress" not in data:
            con.execute("UPDATE cards SET progress=100 WHERE id=?", (card_id,))
        if tags is not None:
            set_tags(con, old["board_id"], card_id, tags)
        con.execute("UPDATE cards SET updated_at=? WHERE id=?", (db.now(), card_id))
        changed = list(data) + (["tags"] if tags is not None else [])
        log(con, old["board_id"], card_id, "card.updated", ", ".join(changed), actor(request))
        card = card_dict(con, one(con, "SELECT * FROM cards WHERE id=?", card_id))
    fire_webhooks(old["board_id"], "card.updated", card)
    return card


def _move(con, card_id, column_id, position):
    card = one(con, "SELECT * FROM cards WHERE id=?", card_id)
    con.execute("UPDATE cards SET column_id=?, position=-1 WHERE id=?", (column_id, card_id))
    if card["column_id"] != column_id:
        renumber(con, card["column_id"])
    ids = [i for i in renumber(con, column_id) if i != card_id]
    ids.insert(min(position, len(ids)), card_id)
    # the submodule card (and the overall-system card) always stays at the top of its column (guideline E.4)
    heads = {r[0] for r in con.execute("SELECT id FROM cards WHERE column_id=? AND kind IN ('overall','submodule')", (column_id,))}
    ids = [i for i in ids if i in heads] + [i for i in ids if i not in heads]
    for pos, cid in enumerate(ids):
        con.execute("UPDATE cards SET position=? WHERE id=?", (pos, cid))


@app.post("/api/cards/{card_id}/move", tags=["cards"], dependencies=[Depends(check_auth)])
def move_card(card_id: int, body: MoveIn, request: Request):
    with db.tx() as con:
        card = one(con, "SELECT * FROM cards WHERE id=?", card_id)
        col = one(con, "SELECT * FROM columns WHERE id=? AND board_id=?", body.column_id, card["board_id"])
        _move(con, card_id, col["id"], body.position)
        con.execute("UPDATE cards SET updated_at=? WHERE id=?", (db.now(), card_id))
        log(con, card["board_id"], card_id, "card.moved", f"{card['title']} → {col['name']}", actor(request))
        out = card_dict(con, one(con, "SELECT * FROM cards WHERE id=?", card_id))
    fire_webhooks(card["board_id"], "card.moved", out)
    return out


@app.delete("/api/cards/{card_id}", tags=["cards"], status_code=204, dependencies=[Depends(check_auth)])
def delete_card(card_id: int, request: Request):
    with db.tx() as con:
        card = one(con, "SELECT * FROM cards WHERE id=?", card_id)
        for a in con.execute("SELECT stored_name FROM attachments WHERE card_id=?", (card_id,)).fetchall():
            _remove_file(a[0])
        con.execute("DELETE FROM cards WHERE id=?", (card_id,))
        renumber(con, card["column_id"])
        log(con, card["board_id"], None, "card.deleted", card["title"], actor(request))
    fire_webhooks(card["board_id"], "card.deleted", {"id": card_id})
    return Response(status_code=204)


def _validate(kind, status, priority):
    if kind is not None and kind not in KINDS:
        raise HTTPException(422, f"kind must be one of {KINDS}")
    if status is not None and status not in STATUSES:
        raise HTTPException(422, f"status must be one of {STATUSES}")
    if priority is not None and priority not in PRIORITIES:
        raise HTTPException(422, f"priority must be one of {PRIORITIES}")


# --------------------------------------------------------------------------- attachments
def _remove_file(stored):
    try:
        os.remove(os.path.join(db.UPLOAD_DIR, stored))
    except OSError:
        pass


@app.post("/api/cards/{card_id}/attachments", tags=["attachments"], status_code=201, dependencies=[Depends(check_auth)])
async def upload(card_id: int, request: Request, file: UploadFile = File(...)):
    con = db.get_con()
    card = one(con, "SELECT * FROM cards WHERE id=?", card_id)
    data = await file.read()
    if len(data) > MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(413, f"File larger than {MAX_UPLOAD_MB} MB")
    stored = uuid.uuid4().hex
    os.makedirs(db.UPLOAD_DIR, exist_ok=True)
    with open(os.path.join(db.UPLOAD_DIR, stored), "wb") as f:
        f.write(data)
    name = os.path.basename(file.filename or "file")[:200]
    with db.tx() as con:
        aid = con.execute("INSERT INTO attachments(card_id, filename, stored_name, mime, size, uploaded_by, uploaded_at) VALUES (?,?,?,?,?,?,?)",
                          (card_id, name, stored, file.content_type or "application/octet-stream", len(data),
                           actor(request), db.now())).lastrowid
        log(con, card["board_id"], card_id, "attachment.added", name, actor(request))
        out = dict(con.execute("SELECT id, filename, mime, size, uploaded_by, uploaded_at FROM attachments WHERE id=?", (aid,)).fetchone())
    fire_webhooks(card["board_id"], "attachment.added", {"card_id": card_id, **out})
    return out


@app.get("/api/attachments/{att_id}", tags=["attachments"], dependencies=[Depends(check_auth)])
def download(att_id: int, inline: bool = False):
    a = one(db.get_con(), "SELECT * FROM attachments WHERE id=?", att_id)
    path = os.path.join(db.UPLOAD_DIR, a["stored_name"])
    if not os.path.exists(path):
        raise HTTPException(404, "File missing")
    disp = "inline" if inline and a["mime"].startswith("image/") else "attachment"
    return FileResponse(path, media_type=a["mime"], filename=a["filename"], content_disposition_type=disp)


@app.delete("/api/attachments/{att_id}", tags=["attachments"], status_code=204, dependencies=[Depends(check_auth)])
def delete_attachment(att_id: int, request: Request):
    with db.tx() as con:
        a = one(con, "SELECT a.*, c.board_id FROM attachments a JOIN cards c ON c.id=a.card_id WHERE a.id=?", att_id)
        con.execute("DELETE FROM attachments WHERE id=?", (att_id,))
        log(con, a["board_id"], a["card_id"], "attachment.deleted", a["filename"], actor(request))
    _remove_file(a["stored_name"])
    return Response(status_code=204)


# --------------------------------------------------------------------------- tags
@app.post("/api/boards/{board_id}/tags", tags=["tags"], status_code=201, dependencies=[Depends(check_auth)])
def create_tag(board_id: int, body: TagIn, request: Request):
    with db.tx() as con:
        one(con, "SELECT id FROM boards WHERE id=?", board_id)
        pos = con.execute("SELECT COALESCE(MAX(position)+1,0) FROM tags WHERE board_id=?", (board_id,)).fetchone()[0]
        tid = con.execute("INSERT INTO tags(board_id, name, color, description, position) VALUES (?,?,?,?,?)",
                          (board_id, body.name, body.color, body.description, pos)).lastrowid
        log(con, board_id, None, "tag.created", body.name, actor(request))
        return dict(one(con, "SELECT * FROM tags WHERE id=?", tid))


@app.patch("/api/tags/{tag_id}", tags=["tags"], dependencies=[Depends(check_auth)])
def patch_tag(tag_id: int, body: TagPatch):
    with db.tx() as con:
        one(con, "SELECT id FROM tags WHERE id=?", tag_id)
        for k, v in body.model_dump(exclude_none=True).items():
            con.execute(f"UPDATE tags SET {k}=? WHERE id=?", (v, tag_id))
        return dict(one(con, "SELECT * FROM tags WHERE id=?", tag_id))


@app.delete("/api/tags/{tag_id}", tags=["tags"], status_code=204, dependencies=[Depends(check_auth)])
def delete_tag(tag_id: int):
    with db.tx() as con:
        one(con, "SELECT id FROM tags WHERE id=?", tag_id)
        con.execute("DELETE FROM tags WHERE id=?", (tag_id,))
    return Response(status_code=204)


# --------------------------------------------------------------------------- activity & webhooks
@app.get("/api/boards/{board_id}/activity", tags=["activity"], dependencies=[Depends(check_auth)])
def activity(board_id: int, card_id: Optional[int] = None, limit: int = 100):
    con = db.get_con()
    if card_id:
        rows = con.execute("SELECT * FROM activity WHERE board_id=? AND card_id=? ORDER BY id DESC LIMIT ?",
                           (board_id, card_id, min(limit, 1000)))
    else:
        rows = con.execute("SELECT * FROM activity WHERE board_id=? ORDER BY id DESC LIMIT ?", (board_id, min(limit, 1000)))
    return [dict(r) for r in rows]


@app.get("/api/boards/{board_id}/webhooks", tags=["integration"], dependencies=[Depends(check_auth)])
def list_webhooks(board_id: int):
    return [{**dict(r), "secret": "•••" if r["secret"] else ""} for r in
            db.get_con().execute("SELECT * FROM webhooks WHERE board_id=?", (board_id,))]


@app.post("/api/boards/{board_id}/webhooks", tags=["integration"], status_code=201, dependencies=[Depends(check_auth)])
def add_webhook(board_id: int, body: WebhookIn):
    with db.tx() as con:
        one(con, "SELECT id FROM boards WHERE id=?", board_id)
        wid = con.execute("INSERT INTO webhooks(board_id, url, secret, created_at) VALUES (?,?,?,?)",
                          (board_id, body.url, body.secret, db.now())).lastrowid
        return {"id": wid, "url": body.url}


@app.delete("/api/webhooks/{hook_id}", tags=["integration"], status_code=204, dependencies=[Depends(check_auth)])
def delete_webhook(hook_id: int):
    with db.tx() as con:
        con.execute("DELETE FROM webhooks WHERE id=?", (hook_id,))
    return Response(status_code=204)


# --------------------------------------------------------------------------- export / import
CARD_EXPORT_FIELDS = ("title", "kind", "status", "priority", "progress", "start_date", "due_date", "assignees", "summary",
                      "concept", "iterations", "versions", "checklist", "links", "doc_link")
REQ_FIELDS = ("code", "category", "title", "binding", "value", "priority", "criticality", "stakeholder", "note", "fulfillment")


def board_export(board_id: int, with_files: bool = False) -> dict:
    b = full_board(db.get_con(), board_id)
    tagname = {t["id"]: t["name"] for t in b["tags"]}
    colpos = {c["id"]: i for i, c in enumerate(b["columns"])}  # interfaces refer to columns by position in exports

    def att(a):
        out = {"filename": a["filename"], "mime": a["mime"]}
        if with_files:
            out["file"] = f"files/{a['id']}_{a['filename']}"
        return out

    return {
        "format": "system-kanban", "version": 2, "exported_at": db.now(),
        "board": {**{k: b.get(k, "") for k in ("name", "description", "doc_link", "task_definition", "context_notes", "language")},
                  **{k: b.get(k) for k in db.BOARD_JSON},
                  "interfaces": [dict(i, a=colpos.get(i.get("a")), b=colpos.get(i.get("b"))) for i in b.get("interfaces", [])]},
        "tags": [{k: t[k] for k in ("key", "name", "color", "description")} for t in b["tags"]],
        "requirements": [{k: r[k] for k in REQ_FIELDS} for r in b["requirements"]],
        "columns": [{"name": c["name"], "description": c["description"], "is_overall": bool(c["is_overall"]),
                     "discipline": c.get("discipline", ""), "function_ids": c.get("function_ids", []),
                     "cards": [{**{k: card[k] for k in CARD_EXPORT_FIELDS},
                                "tags": [tagname[t] for t in card["tags"]],
                                "attachments": [att(a) for a in card["attachments"]]}
                               for card in b["cards"] if card["column_id"] == c["id"]]}
                    for c in b["columns"]],
    }, b


@app.get("/api/boards/{board_id}/export.json", tags=["export"], dependencies=[Depends(check_auth)])
def export_json(board_id: int):
    """Board structure and content as JSON (without the uploaded files; use backup.zip for a complete copy)."""
    data, b = board_export(board_id)
    return JSONResponse(data, headers={"Content-Disposition": f'attachment; filename="{_slug(b["name"])}.json"'})


@app.get("/api/boards/{board_id}/backup.zip", tags=["export"], dependencies=[Depends(check_auth)])
def export_zip(board_id: int):
    """Complete backup of a board including all uploaded files and the generated documentation."""
    data, b = board_export(board_id, with_files=True)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("board.json", json.dumps(data, ensure_ascii=False, indent=2))
        z.writestr("documentation.md", board_to_markdown(b))
        for card in b["cards"]:
            for a in card["attachments"]:
                stored = one(db.get_con(), "SELECT stored_name FROM attachments WHERE id=?", a["id"])["stored_name"]
                path = os.path.join(db.UPLOAD_DIR, stored)
                if os.path.exists(path):
                    z.write(path, f"files/{a['id']}_{a['filename']}")
    return Response(buf.getvalue(), media_type="application/zip",
                    headers={"Content-Disposition": f'attachment; filename="{_slug(b["name"])}-backup.zip"'})


def import_data(data: dict, who: str, files: Optional[zipfile.ZipFile] = None) -> dict:
    if data.get("format") != "system-kanban":
        raise HTTPException(422, "Not a System-Kanban export")
    stored_files = []
    with db.tx() as con:
        ts = db.now()
        b = data.get("board", {})
        bid = con.execute(
            "INSERT INTO boards(name, description, doc_link, task_definition, context_notes, language, ideas, functions, morph, "
            "req_checklist, settings, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (b.get("name", "Imported board"), b.get("description", ""), b.get("doc_link", ""),
             b.get("task_definition", ""), b.get("context_notes", ""),
             b.get("language", "en") if b.get("language") in LANGS else "en",
             *[json.dumps(b.get(k) or json.loads(e), ensure_ascii=False) for k, e in db.BOARD_JSON.items() if k != "interfaces"],
             ts, ts)).lastrowid
        by_name = {}
        for pos, t in enumerate(data.get("tags", [])):
            by_name[t["name"]] = con.execute(
                "INSERT INTO tags(board_id, key, name, color, description, position) VALUES (?,?,?,?,?,?)",
                (bid, t.get("key", ""), t["name"], t.get("color", "#64748b"), t.get("description", ""), pos)).lastrowid
        for pos, r in enumerate(data.get("requirements", [])):
            con.execute(f"INSERT INTO requirements(board_id, {', '.join(REQ_FIELDS)}, position, created_at, updated_at) "
                        f"VALUES (?, {', '.join('?' * len(REQ_FIELDS))}, ?, ?, ?)",
                        (bid, *[r.get(k, "") for k in REQ_FIELDS], pos, ts, ts))
        col_ids = []
        for c in data.get("columns", []):
            cid = insert_column(con, bid, c["name"], c.get("is_overall", False), c.get("description", ""))
            col_ids.append(cid)
            con.execute("UPDATE columns SET discipline=?, function_ids=? WHERE id=?",
                        (c.get("discipline", ""), json.dumps(c.get("function_ids", [])), cid))
            for card in c.get("cards", []):
                _validate(card.get("kind"), card.get("status"), card.get("priority"))
                card_id = insert_card(con, bid, cid, card, [by_name[n] for n in card.get("tags", []) if n in by_name])
                for a in card.get("attachments", []):
                    if not isinstance(a, dict) or not files or a.get("file") not in files.namelist():
                        continue
                    stored = uuid.uuid4().hex
                    content = files.read(a["file"])
                    with open(os.path.join(db.UPLOAD_DIR, stored), "wb") as f:
                        f.write(content)
                    stored_files.append(stored)
                    con.execute("INSERT INTO attachments(card_id, filename, stored_name, mime, size, uploaded_by, uploaded_at) VALUES (?,?,?,?,?,?,?)",
                                (card_id, os.path.basename(a["filename"])[:200], stored, a.get("mime", "application/octet-stream"),
                                 len(content), who, ts))
        ifs = [dict(i, a=col_ids[i["a"]], b=col_ids[i["b"]]) for i in b.get("interfaces", []) or []
               if isinstance(i.get("a"), int) and isinstance(i.get("b"), int) and max(i["a"], i["b"]) < len(col_ids)]
        con.execute("UPDATE boards SET interfaces=? WHERE id=?", (json.dumps(ifs, ensure_ascii=False), bid))
        log(con, bid, None, "board.imported", b.get("name", ""), who)
        return full_board(con, bid)


# --------------------------------------------------------------------------- company templates (guideline activity F)
@app.get("/api/templates", tags=["templates"], dependencies=[Depends(check_auth)])
def list_templates():
    """Company templates, e.g. a typical structure and set of requirements from earlier projects (guideline F.2)."""
    return [dict(r) for r in db.get_con().execute(
        "SELECT id, name, description, created_at FROM company_templates ORDER BY name")]


@app.post("/api/boards/{board_id}/save-template", tags=["templates"], status_code=201, dependencies=[Depends(check_auth)])
def save_template(board_id: int, body: TemplateIn):
    """Save a board as company template. Without cards, only the structure, tags, requirements, functions,
    interfaces and settings are kept, together with the overall-system and submodule cards."""
    data, _ = board_export(board_id)
    if not body.include_cards:
        for c in data["columns"]:
            c["cards"] = [dict(k, iterations=[], versions=[], checklist=[], attachments=[], links=[], assignees=[],
                               start_date="", due_date="", status="not_started", progress=0)
                          for k in c["cards"] if k["kind"] in ("overall", "submodule")]
        data["board"]["ideas"] = []
    for c in data["columns"]:
        for k in c["cards"]:
            k["attachments"] = []
    with db.tx() as con:
        tid = con.execute("INSERT INTO company_templates(name, description, data, created_at) VALUES (?,?,?,?)",
                          (body.name, body.description, json.dumps(data, ensure_ascii=False), db.now())).lastrowid
    return {"id": tid, "name": body.name, "description": body.description}


@app.delete("/api/templates/{template_id}", tags=["templates"], status_code=204, dependencies=[Depends(check_auth)])
def delete_template(template_id: int):
    with db.tx() as con:
        one(con, "SELECT id FROM company_templates WHERE id=?", template_id)
        con.execute("DELETE FROM company_templates WHERE id=?", (template_id,))
    return Response(status_code=204)


@app.post("/api/import", tags=["export"], status_code=201, dependencies=[Depends(check_auth)])
def import_json(data: dict, request: Request):
    """Create a new board from a JSON export."""
    return import_data(data, actor(request))


@app.post("/api/import/zip", tags=["export"], status_code=201, dependencies=[Depends(check_auth)])
async def import_zip(request: Request, file: UploadFile = File(...)):
    """Create a new board from a backup.zip, including all files."""
    raw = await file.read()
    try:
        z = zipfile.ZipFile(io.BytesIO(raw))
        data = json.loads(z.read("board.json"))
    except (zipfile.BadZipFile, KeyError, ValueError):
        raise HTTPException(422, "Not a System-Kanban backup (board.json missing)")
    os.makedirs(db.UPLOAD_DIR, exist_ok=True)
    return import_data(data, actor(request), z)


# --------------------------------------------------------------------------- requirements (guideline activity B)
def next_code(con, board_id, category):
    codes = {r[0] for r in con.execute("SELECT code FROM requirements WHERE board_id=? AND category=?", (board_id, category))}
    i = 1
    while True:
        if category == "non_technical":
            n, code = i, ""
            while n:
                n, rem = divmod(n - 1, 26)
                code = chr(65 + rem) + code
        else:
            code = str(i)
        if code not in codes:
            return code
        i += 1


def _check_req(d):
    if d.get("category") not in (None, "technical", "non_technical"):
        raise HTTPException(422, "category must be technical or non_technical")
    if d.get("binding") not in (None, "fixed", "desired"):
        raise HTTPException(422, "binding must be fixed or desired")
    if d.get("priority") not in (None, "low", "medium", "high"):
        raise HTTPException(422, "priority must be low, medium or high")


@app.get("/api/boards/{board_id}/requirements", tags=["requirements"], dependencies=[Depends(check_auth)])
def list_requirements(board_id: int):
    return full_board(db.get_con(), board_id)["requirements"]


@app.post("/api/boards/{board_id}/requirements", tags=["requirements"], status_code=201, dependencies=[Depends(check_auth)])
def create_requirement(board_id: int, body: RequirementIn, request: Request):
    d = body.model_dump()
    _check_req(d)
    with db.tx() as con:
        one(con, "SELECT id FROM boards WHERE id=?", board_id)
        d["code"] = d["code"].strip() or next_code(con, board_id, d["category"])
        pos = con.execute("SELECT COALESCE(MAX(position)+1,0) FROM requirements WHERE board_id=?", (board_id,)).fetchone()[0]
        ts = db.now()
        rid = con.execute(f"INSERT INTO requirements(board_id, {', '.join(REQ_FIELDS)}, position, created_at, updated_at) "
                          f"VALUES (?, {', '.join('?' * len(REQ_FIELDS))}, ?, ?, ?)",
                          (board_id, *[d[k] for k in REQ_FIELDS], pos, ts, ts)).lastrowid
        log(con, board_id, None, "requirement.created", f"{d['code']} {d['title']}", actor(request))
        out = dict(one(con, "SELECT * FROM requirements WHERE id=?", rid))
    fire_webhooks(board_id, "requirement.created", out)
    return out


@app.patch("/api/requirements/{req_id}", tags=["requirements"], dependencies=[Depends(check_auth)])
def patch_requirement(req_id: int, body: RequirementPatch, request: Request):
    d = body.model_dump(exclude_none=True)
    _check_req(d)
    with db.tx() as con:
        r = one(con, "SELECT * FROM requirements WHERE id=?", req_id)
        if "category" in d and d["category"] != r["category"] and "code" not in d:
            d["code"] = next_code(con, r["board_id"], d["category"])
        for k, v in d.items():
            con.execute(f"UPDATE requirements SET {k}=? WHERE id=?", (v, req_id))
        con.execute("UPDATE requirements SET updated_at=? WHERE id=?", (db.now(), req_id))
        log(con, r["board_id"], None, "requirement.updated", f"{r['code']} {', '.join(d)}", actor(request))
        out = dict(one(con, "SELECT * FROM requirements WHERE id=?", req_id))
    fire_webhooks(r["board_id"], "requirement.updated", out)
    return out


@app.delete("/api/requirements/{req_id}", tags=["requirements"], status_code=204, dependencies=[Depends(check_auth)])
def delete_requirement(req_id: int, request: Request):
    with db.tx() as con:
        r = one(con, "SELECT * FROM requirements WHERE id=?", req_id)
        con.execute("DELETE FROM requirements WHERE id=?", (req_id,))
        log(con, r["board_id"], None, "requirement.deleted", f"{r['code']} {r['title']}", actor(request))
    return Response(status_code=204)


@app.get("/api/boards/{board_id}/export.csv", tags=["export"], dependencies=[Depends(check_auth)])
def export_csv(board_id: int):
    b = full_board(db.get_con(), board_id)
    tagname = {t["id"]: t["name"] for t in b["tags"]}
    colname = {c["id"]: c["name"] for c in b["columns"]}
    buf = io.StringIO()
    wr = csv.writer(buf, delimiter=";")
    wr.writerow(["id", "subsystem", "title", "kind", "status", "priority", "progress", "tags", "assignees",
                 "start_date", "due_date", "summary", "concept", "final_version", "checklist_done", "checklist_total"])
    for c in b["cards"]:
        v = c["versions"][-1]["text"] if c["versions"] else ""
        wr.writerow([c["id"], colname[c["column_id"]], c["title"], c["kind"], c["status"], c["priority"], c["progress"],
                     ", ".join(tagname[t] for t in c["tags"]), ", ".join(c["assignees"]), c["start_date"], c["due_date"],
                     c["summary"], c["concept"], v, sum(1 for i in c["checklist"] if i.get("done")), len(c["checklist"])])
    return Response("﻿" + buf.getvalue(), media_type="text/csv; charset=utf-8",
                    headers={"Content-Disposition": f'attachment; filename="{_slug(b["name"])}.csv"'})


@app.get("/api/boards/{board_id}/documentation.md", tags=["export"], dependencies=[Depends(check_auth)])
def export_md(board_id: int, download: bool = True):
    b = full_board(db.get_con(), board_id)
    headers = {"Content-Disposition": f'attachment; filename="{_slug(b["name"])}-documentation.md"'} if download else {}
    return PlainTextResponse(board_to_markdown(b), media_type="text/markdown; charset=utf-8", headers=headers)


@app.get("/api/boards/{board_id}/documentation.html", tags=["export"], dependencies=[Depends(check_auth)])
def export_html(board_id: int):
    return HTMLResponse(board_to_html(full_board(db.get_con(), board_id)))


@app.get("/api/boards/{board_id}/context.md", tags=["integration"], dependencies=[Depends(check_auth)])
def ai_context(board_id: int, include_completed: bool = True):
    """Compact, machine-readable project context, e.g. for an AI assistant (retrieval-augmented generation)."""
    b = full_board(db.get_con(), board_id)
    acts = activity(board_id, limit=30)
    return PlainTextResponse(board_to_context(b, acts, include_completed), media_type="text/markdown; charset=utf-8")


def _slug(s):
    return "".join(ch if ch.isalnum() else "-" for ch in s.lower()).strip("-")[:60] or "board"


# --------------------------------------------------------------------------- AI integration
@app.post("/api/boards/{board_id}/assistant", tags=["integration"], dependencies=[Depends(check_auth)])
def assistant(board_id: int, body: AssistantIn):
    """Ask the configured language model a question about the project (needs SK_LLM_BASE_URL)."""
    from . import ai
    b = full_board(db.get_con(), board_id)
    context = board_to_context(b, activity(board_id, limit=30))
    return {"answer": ai.ask(context, body.question, body.history)}


@app.post("/mcp", tags=["integration"], dependencies=[Depends(check_auth)])
async def mcp_endpoint(request: Request):
    """Model Context Protocol endpoint (streamable HTTP, JSON responses) for AI tools such as Claude."""
    from . import mcp
    try:
        msg = await request.json()
    except ValueError:
        return JSONResponse({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}, status_code=400)
    out = mcp.handle(msg)
    if out is None:
        return Response(status_code=202)
    return JSONResponse(out)


@app.get("/mcp", include_in_schema=False)
def mcp_get():
    return Response(status_code=405, headers={"Allow": "POST"})
