"""Model Context Protocol (MCP) server for System-Kanban.

AI tools such as Claude Desktop, Claude Code, or other MCP clients connect to
http(s)://<host>/mcp (streamable HTTP) or through the stdio bridge `mcp_stdio.py`.
They can read the project context and continue working on the board:
create and update cards, document iterations, move cards, and add requirements.
"""
import json

from fastapi import HTTPException

PROTOCOL = "2025-06-18"
ACTOR = "AI assistant (MCP)"


class _Req:
    """Minimal stand-in for a request, so that the history shows the AI as the author."""
    headers = {"x-user": ACTOR}
    cookies = {}


def _m():
    from . import main
    return main


def _board(board_id):
    return _m().full_board(_m().db.get_con(), int(board_id))


def _column(board, subsystem):
    for c in board["columns"]:
        if str(c["id"]) == str(subsystem) or c["name"].lower() == str(subsystem).lower():
            return c
    names = ", ".join(c["name"] for c in board["columns"])
    raise ValueError(f"Unknown subsystem '{subsystem}'. Existing subsystems: {names}")


def _tag_ids(board, names):
    out = []
    for n in names or []:
        t = next((t for t in board["tags"] if t["name"].lower() == n.lower() or t["key"] == n), None)
        if t is None:
            raise ValueError(f"Unknown tag '{n}'. Existing tags: {', '.join(t['name'] for t in board['tags'])}")
        out.append(t["id"])
    return out


def _card_text(c, board):
    col = next(x["name"] for x in board["columns"] if x["id"] == c["column_id"])
    tags = [t["name"] for t in board["tags"] if t["id"] in c["tags"]]
    return json.dumps({k: c[k] for k in ("id", "title", "kind", "status", "priority", "progress", "start_date", "due_date",
                                          "assignees", "summary", "concept", "iterations", "versions", "checklist", "links")}
                      | {"subsystem": col, "tags": tags, "attachments": [a["filename"] for a in c["attachments"]]},
                      ensure_ascii=False, indent=1)


# --------------------------------------------------------------------------- tools
def t_list_boards(_):
    return json.dumps([{k: b[k] for k in ("id", "name", "description", "card_count", "column_count", "updated_at")}
                       for b in _m().list_boards()], ensure_ascii=False, indent=1)


def t_context(a):
    m = _m()
    b = _board(a["board_id"])
    return m.board_to_context(b, m.activity(b["id"], limit=30), a.get("include_completed", True))


def t_search(a):
    b = _board(a["board_id"])
    words = a["query"].lower().split()
    hits = []
    for c in b["cards"]:
        hay = " ".join([c["title"], c["summary"], c["concept"], *[i.get("text", "") for i in c["iterations"]],
                        *[v.get("text", "") for v in c["versions"]], *c["assignees"]]).lower()
        if all(w in hay for w in words):
            col = next(x["name"] for x in b["columns"] if x["id"] == c["column_id"])
            hits.append({"id": c["id"], "title": c["title"], "subsystem": col, "status": c["status"]})
    return json.dumps(hits, ensure_ascii=False, indent=1) if hits else "No matching cards."


def t_get_card(a):
    m = _m()
    c = m.get_card(int(a["card_id"]))
    return _card_text(c, _board(c["board_id"]))


def t_create_card(a):
    m = _m()
    b = _board(a["board_id"])
    col = _column(b, a["subsystem"])
    tags = _tag_ids(b, a.get("tags", ["Task"] if any(t["key"] == "task" for t in b["tags"]) else []))
    card = m.create_card(b["id"], m.CardIn(column_id=col["id"], title=a["title"], tags=tags,
                                            priority=a.get("priority", "medium"), summary=a.get("summary", "")), _Req())
    extra = {k: a[k] for k in ("concept", "assignees", "due_date", "start_date", "checklist") if k in a}
    if "checklist" in extra:
        extra["checklist"] = [{"text": x, "done": False} for x in extra["checklist"]]
    if extra:
        card = m.patch_card(card["id"], m.CardPatch(**extra), _Req())
    return f"Created card #{card['id']} '{card['title']}' in subsystem '{col['name']}'."


def t_update_card(a):
    m = _m()
    c = m.get_card(int(a["card_id"]))
    b = _board(c["board_id"])
    fields = {k: a[k] for k in ("title", "status", "priority", "progress", "summary", "concept", "assignees",
                                "start_date", "due_date", "doc_link") if k in a}
    if "tags" in a:
        fields["tags"] = _tag_ids(b, a["tags"])
    if "release_version" in a:
        fields["versions"] = c["versions"] + [{"version": a["release_version"].get("version", "1.0"),
                                               "date": a["release_version"].get("date", ""),
                                               "text": a["release_version"].get("text", "")}]
    if "check_items" in a:
        done = {x.lower() for x in a["check_items"]}
        fields["checklist"] = [{**i, "done": i.get("done") or i.get("text", "").lower() in done} for i in c["checklist"]]
    if "add_checklist" in a:
        fields["checklist"] = fields.get("checklist", c["checklist"]) + [{"text": x, "done": False} for x in a["add_checklist"]]
    if not fields:
        return "Nothing to update."
    card = m.patch_card(c["id"], m.CardPatch(**fields), _Req())
    return f"Updated card #{card['id']}: {', '.join(fields)}."


def t_add_iteration(a):
    m = _m()
    c = m.get_card(int(a["card_id"]))
    it = {"date": a.get("date") or m.db.now()[:10], "author": a.get("author") or ACTOR, "text": a["text"]}
    m.patch_card(c["id"], m.CardPatch(iterations=c["iterations"] + [it]), _Req())
    return f"Added iteration entry to card #{c['id']} '{c['title']}'."


def t_move_card(a):
    m = _m()
    c = m.get_card(int(a["card_id"]))
    col = _column(_board(c["board_id"]), a["subsystem"])
    m.move_card(c["id"], m.MoveIn(column_id=col["id"], position=int(a.get("position", 9999))), _Req())
    return f"Moved card #{c['id']} to subsystem '{col['name']}'."


def t_add_subsystem(a):
    m = _m()
    col = m.create_column(int(a["board_id"]), m.ColumnIn(name=a["name"], description=a.get("description", "")), _Req())
    return f"Added subsystem '{col['name']}' (column #{col['id']}) with its submodule card."


def t_list_requirements(a):
    reqs = _m().list_requirements(int(a["board_id"]))
    keys = ("id", "code", "category", "title", "binding", "value", "priority", "criticality", "stakeholder", "note", "fulfillment")
    return json.dumps([{k: r[k] for k in keys} for r in reqs], ensure_ascii=False, indent=1) if reqs else "No requirements yet."


def t_add_requirement(a):
    m = _m()
    r = m.create_requirement(int(a["board_id"]), m.RequirementIn(**{k: a[k] for k in (
        "title", "category", "binding", "value", "priority", "criticality", "stakeholder", "note") if k in a}), _Req())
    return f"Added requirement {r['code']} '{r['title']}'."


def t_update_board_context(a):
    m = _m()
    fields = {k: a[k] for k in ("task_definition", "context_notes", "description") if k in a}
    m.patch_board(int(a["board_id"]), m.BoardPatch(**fields), _Req())
    return f"Updated {', '.join(fields)}."


S = {"type": "string"}
I = {"type": "integer"}
TOOLS = [
    ("list_boards", "List all System-Kanban boards (projects).", {}, [], t_list_boards, True),
    ("get_project_context", "Read the full project context of a board: task definition, requirements, system structure with all "
     "subsystems and cards (status, concept, latest iteration, released version, open checklist items) and recent changes. "
     "Call this first before working on a project.",
     {"board_id": I, "include_completed": {"type": "boolean"}}, ["board_id"], t_context, True),
    ("search_cards", "Full-text search over the cards of a board.", {"board_id": I, "query": S}, ["board_id", "query"], t_search, True),
    ("get_card", "Read all details of a card.", {"card_id": I}, ["card_id"], t_get_card, True),
    ("list_requirements", "List the requirements of a board (guideline activity B).", {"board_id": I}, ["board_id"], t_list_requirements, True),
    ("create_card", "Create an element card in a subsystem (column). Subsystem by name or id. Tags by name; default tag is Task.",
     {"board_id": I, "subsystem": S, "title": S, "summary": S, "concept": S,
      "priority": {"type": "string", "enum": ["low", "medium", "high", "urgent"]},
      "tags": {"type": "array", "items": S}, "assignees": {"type": "array", "items": S},
      "start_date": {"type": "string", "description": "YYYY-MM-DD"}, "due_date": {"type": "string", "description": "YYYY-MM-DD"},
      "checklist": {"type": "array", "items": S}},
     ["board_id", "subsystem", "title"], t_create_card, False),
    ("update_card", "Update fields of a card. 'tags' replaces all tags. 'release_version' appends a released version. "
     "'check_items' ticks checklist items by text, 'add_checklist' adds items.",
     {"card_id": I, "title": S, "status": {"type": "string", "enum": ["not_started", "in_progress", "completed"]},
      "priority": {"type": "string", "enum": ["low", "medium", "high", "urgent"]}, "progress": I, "summary": S, "concept": S,
      "assignees": {"type": "array", "items": S}, "start_date": S, "due_date": S, "doc_link": S,
      "tags": {"type": "array", "items": S},
      "release_version": {"type": "object", "properties": {"version": S, "date": S, "text": S}},
      "check_items": {"type": "array", "items": S}, "add_checklist": {"type": "array", "items": S}},
     ["card_id"], t_update_card, False),
    ("add_iteration", "Document an iteration step on a card (what was tried or decided, and why).",
     {"card_id": I, "text": S, "author": S, "date": S}, ["card_id", "text"], t_add_iteration, False),
    ("move_card", "Move a card to another subsystem.", {"card_id": I, "subsystem": S, "position": I}, ["card_id", "subsystem"], t_move_card, False),
    ("add_subsystem", "Add a subsystem (column with submodule card) to the system structure.",
     {"board_id": I, "name": S, "description": S}, ["board_id", "name"], t_add_subsystem, False),
    ("add_requirement", "Add a requirement. category: technical | non_technical; binding: fixed | desired; priority: low | medium | high.",
     {"board_id": I, "title": S, "category": {"type": "string", "enum": ["technical", "non_technical"]},
      "binding": {"type": "string", "enum": ["fixed", "desired"]}, "value": S,
      "priority": {"type": "string", "enum": ["low", "medium", "high"]}, "criticality": S, "stakeholder": S, "note": S},
     ["board_id", "title"], t_add_requirement, False),
    ("update_project_context", "Update the task definition or the context notes of a board.",
     {"board_id": I, "task_definition": S, "context_notes": S, "description": S}, ["board_id"], t_update_board_context, False),
]
BY_NAME = {t[0]: t for t in TOOLS}


def _tool_list():
    return [{"name": n, "description": d,
             "inputSchema": {"type": "object", "properties": p, "required": r},
             "annotations": {"readOnlyHint": ro}} for n, d, p, r, _, ro in TOOLS]


def handle(msg):
    """Handle one JSON-RPC message; returns the response or None for notifications."""
    if isinstance(msg, list):  # batch
        out = [x for x in (handle(m) for m in msg) if x is not None]
        return out or None
    mid, method, params = msg.get("id"), msg.get("method", ""), msg.get("params") or {}
    if mid is None:
        return None
    ok = lambda result: {"jsonrpc": "2.0", "id": mid, "result": result}
    err = lambda code, text: {"jsonrpc": "2.0", "id": mid, "error": {"code": code, "message": text}}
    if method == "initialize":
        return ok({"protocolVersion": params.get("protocolVersion") or PROTOCOL,
                   "capabilities": {"tools": {"listChanged": False}, "resources": {"listChanged": False}},
                   "serverInfo": {"name": "system-kanban", "version": _m().VERSION},
                   "instructions": "System-Kanban: columns are subsystems, cards document elements as concept, iterations, "
                                   "released version. Start with get_project_context."})
    if method == "ping":
        return ok({})
    if method == "tools/list":
        return ok({"tools": _tool_list()})
    if method == "tools/call":
        tool = BY_NAME.get(params.get("name"))
        if not tool:
            return err(-32602, f"Unknown tool: {params.get('name')}")
        try:
            text = tool[4](params.get("arguments") or {})
            return ok({"content": [{"type": "text", "text": text}], "isError": False})
        except HTTPException as e:
            return ok({"content": [{"type": "text", "text": f"Error: {e.detail}"}], "isError": True})
        except (ValueError, KeyError, TypeError) as e:
            return ok({"content": [{"type": "text", "text": f"Error: {e}"}], "isError": True})
    if method == "resources/list":
        return ok({"resources": [{"uri": f"systemkanban://boards/{b['id']}/context", "name": f"Project context: {b['name']}",
                                  "mimeType": "text/markdown"} for b in _m().list_boards()]})
    if method == "resources/read":
        uri = params.get("uri", "")
        try:
            bid = int(uri.split("/boards/")[1].split("/")[0])
            return ok({"contents": [{"uri": uri, "mimeType": "text/markdown", "text": t_context({"board_id": bid})}]})
        except (IndexError, ValueError, HTTPException):
            return err(-32602, f"Unknown resource: {uri}")
    return err(-32601, f"Method not found: {method}")
