"""SQLite storage for System-Kanban.

A single SQLite file keeps the tool easy to host: back it up by copying the
file. All JSON-like fields (assignees, iterations, checklist, ...) are stored
as JSON text.
"""
import json
import os
import sqlite3
import threading
from contextlib import contextmanager
from datetime import datetime, timezone

DATA_DIR = os.environ.get("SK_DATA_DIR", os.path.join(os.path.dirname(__file__), "..", "data"))
DB_PATH = os.environ.get("SK_DB_PATH", os.path.join(DATA_DIR, "system-kanban.sqlite3"))
UPLOAD_DIR = os.environ.get("SK_UPLOAD_DIR", os.path.join(DATA_DIR, "uploads"))

SCHEMA = """
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS boards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    doc_link TEXT NOT NULL DEFAULT '',
    archived INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS columns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0,
    is_overall INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    key TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#64748b',
    description TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    column_id INTEGER NOT NULL REFERENCES columns(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'element',
    position INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'not_started',
    priority TEXT NOT NULL DEFAULT 'medium',
    progress INTEGER NOT NULL DEFAULT 0,
    start_date TEXT NOT NULL DEFAULT '',
    due_date TEXT NOT NULL DEFAULT '',
    assignees TEXT NOT NULL DEFAULT '[]',
    summary TEXT NOT NULL DEFAULT '',
    concept TEXT NOT NULL DEFAULT '',
    iterations TEXT NOT NULL DEFAULT '[]',
    versions TEXT NOT NULL DEFAULT '[]',
    checklist TEXT NOT NULL DEFAULT '[]',
    links TEXT NOT NULL DEFAULT '[]',
    doc_link TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS card_tags (
    card_id INTEGER NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (card_id, tag_id)
);
CREATE TABLE IF NOT EXISTS attachments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    card_id INTEGER NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    stored_name TEXT NOT NULL,
    mime TEXT NOT NULL DEFAULT 'application/octet-stream',
    size INTEGER NOT NULL DEFAULT 0,
    uploaded_by TEXT NOT NULL DEFAULT '',
    uploaded_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    card_id INTEGER,
    action TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT '',
    actor TEXT NOT NULL DEFAULT '',
    at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS webhooks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    secret TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS requirements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    code TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'technical',
    title TEXT NOT NULL,
    binding TEXT NOT NULL DEFAULT 'fixed',
    value TEXT NOT NULL DEFAULT '',
    priority TEXT NOT NULL DEFAULT 'medium',
    criticality TEXT NOT NULL DEFAULT '',
    stakeholder TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    fulfillment TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS company_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    data TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cards_board ON cards(board_id);
CREATE INDEX IF NOT EXISTS idx_cards_column ON cards(column_id);
CREATE INDEX IF NOT EXISTS idx_activity_board ON activity(board_id, id);
"""

JSON_FIELDS = ("assignees", "iterations", "versions", "checklist", "links")
BOARD_JSON = {"ideas": "[]", "functions": "[]", "interfaces": "[]", "morph": "[]", "req_checklist": "{}", "settings": "{}"}

_lock = threading.RLock()


def now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def connect() -> sqlite3.Connection:
    os.makedirs(os.path.dirname(os.path.abspath(DB_PATH)), exist_ok=True)
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    con = sqlite3.connect(DB_PATH, check_same_thread=False)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")
    con.execute("PRAGMA journal_mode = WAL")
    return con


_local = threading.local()
_generation = [0]
_schema_ready = [False]

# columns added after the first release; created on start-up if missing
MIGRATIONS = {
    "boards": [("task_definition", "TEXT NOT NULL DEFAULT ''"), ("context_notes", "TEXT NOT NULL DEFAULT ''"),
               ("language", "TEXT NOT NULL DEFAULT 'en'"),
               # guideline activities A, C, D and F (JSON)
               ("ideas", "TEXT NOT NULL DEFAULT '[]'"), ("functions", "TEXT NOT NULL DEFAULT '[]'"),
               ("interfaces", "TEXT NOT NULL DEFAULT '[]'"), ("morph", "TEXT NOT NULL DEFAULT '[]'"),
               ("req_checklist", "TEXT NOT NULL DEFAULT '{}'"), ("settings", "TEXT NOT NULL DEFAULT '{}'")],
    "columns": [("function_ids", "TEXT NOT NULL DEFAULT '[]'"), ("discipline", "TEXT NOT NULL DEFAULT ''")],
}


def migrate(con: sqlite3.Connection) -> None:
    for table, cols in MIGRATIONS.items():
        have = {r[1] for r in con.execute(f"PRAGMA table_info({table})")}
        for name, ddl in cols:
            if name not in have:
                con.execute(f"ALTER TABLE {table} ADD COLUMN {name} {ddl}")
    con.commit()


def get_con() -> sqlite3.Connection:
    """One connection per thread (SQLite in WAL mode allows concurrent readers)."""
    con = getattr(_local, "con", None)
    if con is None or getattr(_local, "gen", -1) != _generation[0]:
        con = connect()
        con.execute("PRAGMA busy_timeout = 5000")
        with _lock:
            if not _schema_ready[0]:
                con.executescript(SCHEMA)
                migrate(con)
                _schema_ready[0] = True
        _local.con, _local.gen = con, _generation[0]
    return con


def reset_for_tests(path: str, upload_dir: str) -> None:
    """Point the module at a fresh database (used by the test-suite)."""
    global DB_PATH, UPLOAD_DIR
    DB_PATH, UPLOAD_DIR = path, upload_dir
    _generation[0] += 1
    _schema_ready[0] = False
    get_con()


@contextmanager
def tx():
    """Write transaction; writes are serialized by a process-wide lock."""
    con = get_con()
    with _lock:
        try:
            yield con
            con.commit()
        except Exception:
            con.rollback()
            raise


def storage_info() -> dict:
    files = [os.path.join(UPLOAD_DIR, f) for f in os.listdir(UPLOAD_DIR)] if os.path.isdir(UPLOAD_DIR) else []
    return {
        "data_dir": os.path.abspath(os.path.dirname(DB_PATH)),
        "database": os.path.abspath(DB_PATH),
        "database_bytes": os.path.getsize(DB_PATH) if os.path.exists(DB_PATH) else 0,
        "upload_dir": os.path.abspath(UPLOAD_DIR),
        "upload_files": len(files),
        "upload_bytes": sum(os.path.getsize(f) for f in files if os.path.isfile(f)),
    }




def row_to_card(row: sqlite3.Row) -> dict:
    d = dict(row)
    for f in JSON_FIELDS:
        d[f] = json.loads(d.get(f) or "[]")
    return d


def row_to_board(row) -> dict:
    d = dict(row)
    for f, empty in BOARD_JSON.items():
        try:
            d[f] = json.loads(d.get(f) or empty)
        except ValueError:
            d[f] = json.loads(empty)
    return d


def row_to_column(row) -> dict:
    d = dict(row)
    try:
        d["function_ids"] = json.loads(d.get("function_ids") or "[]")
    except ValueError:
        d["function_ids"] = []
    return d
