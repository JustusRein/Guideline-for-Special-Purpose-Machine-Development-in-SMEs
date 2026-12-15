# System-Kanban – open-source reference implementation

System-Kanban is the task board of the *Guideline for the Development of Special-Purpose Machines in SMEs*.
Its columns are the **subsystems of the system structure**, **tags** carry the status, and every **card documents its element**
from concept through iterations to the released version (Version 1.0).

This tool is a **prototype**. It implements the full method of chapter E of the guideline, can be hosted inside a company
network at no cost, and can be integrated into other systems through a REST API, webhooks, and exports.

> **Origin.** The software was programmed by Claude (Anthropic), an AI model, as an exemplary implementation on behalf of the
> authors of the guideline. It is covered by an automated test suite but has not yet been evaluated in an industrial project.
> Licensed under the MIT License (see `LICENSE` in the repository root).

![System view](docs/board.png)

## Features

| Guideline (chapter E) | In System-Kanban |
| --- | --- |
| Columns = subsystems, leftmost column = overall system | Columns are created from the system structure; the overall-system column always stays first |
| First card of each column describes the submodule | Submodule card is created with each column, stays on top, and is renamed with its column |
| Tags instead of status columns (Task, Waiting for Approval, Waiting for Parts, Testing, On Hold, Discuss, Submodule, Complete Assembly, Rejected) | Recommended tags in English or German, editable colours and descriptions, filter by tag |
| Filter by “Task” for the classic Kanban view | **Task view**: all task cards grouped by status, drag & drop to change the status |
| Card stores responsible persons, subsystem, status, priority, and dates | Card fields incl. progress, start and due date (overdue cards are highlighted) |
| Notes structured as Concept → Iterations → Version 1.0 | Dedicated sections; iterations as a dated timeline; several released versions (1.0, 1.1, 2.0) |
| Checklist and attachments (CAD files, drawings) | Checklist, file upload with image preview, links to file locations |
| Linked text document: submodules = chapters, cards = sub-chapters | **Documentation view** generated from the board; export as Markdown or printable HTML (PDF) |
| Template board | Board templates: guideline template, empty board, filled example |
| Export as table | CSV (Excel), JSON backup and import |

Additional features: full-text search, filter by person, history of every change, drag & drop of cards and columns,
automatic refresh when colleagues change the board, English and German user interface, light and dark mode.

## Quick start

**Docker (recommended for hosting inside the company network)**

```bash
cd software/system-kanban
docker compose up -d --build
# open http://localhost:8000
```

Data (SQLite database and uploaded files) is stored in the Docker volume `kanban-data`. Back it up by copying the volume.

**Without Docker** (Python ≥ 3.10)

```bash
cd software/system-kanban
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `SK_DATA_DIR` | `./data` | Folder for the database and uploads |
| `SK_ACCESS_TOKEN` | *(empty)* | Optional shared access token. Users sign in once; API clients send `Authorization: Bearer <token>` |
| `SK_MAX_UPLOAD_MB` | `50` | Maximum size of an uploaded file |

For user accounts and single sign-on, run System-Kanban behind a reverse proxy of your company (e.g. with OAuth2 Proxy,
Authelia, or your existing SSO). The display name in the history is set by each user in the browser.
Use HTTPS when the tool is reachable from outside a trusted network.

## Integration

* **REST API** with interactive documentation at `/api/docs` (OpenAPI schema at `/api/openapi.json`).
  Boards, columns, cards, tags, attachments, and history can be read and changed.
* **Webhooks** (per board, *More → Integration & API*): every change is sent as JSON via `POST`.
  With a secret, the request carries the header `X-SystemKanban-Signature: sha256=<HMAC>`.
* **Exports**: `/api/boards/{id}/export.json`, `export.csv`, `documentation.md`, `documentation.html`.
* **Project context for AI assistants**: `/api/boards/{id}/context.md` returns the system structure, open work, latest iterations,
  released versions, and recent changes in a compact Markdown form that can be passed to an assistant based on a large language model
  (e.g. via retrieval-augmented generation). Only connect assistants that may process your development data, for example models operated on premises.

Example:

```bash
# create a card in column 5 of board 1
curl -X POST http://localhost:8000/api/boards/1/cards \
     -H "Content-Type: application/json" -H "X-User: Jane Doe" \
     -d '{"column_id": 5, "title": "Gripper finger", "priority": "high"}'
```

## Development

```bash
pip install -r requirements-dev.txt
pytest -q
```

The back end is a small FastAPI application (`app/main.py`) with SQLite storage (`app/db.py`); the front end is plain
HTML, CSS, and JavaScript without a build step (`app/static`).

## Screenshots

| Card with concept, iterations and released version | Task view |
| --- | --- |
| ![Card](docs/card.png) | ![Task view](docs/task-view.png) |

---

### Kurzbeschreibung (Deutsch)

System-Kanban ist die Open-Source-Referenzimplementierung des System-Kanban aus dem Leitfaden zur Entwicklung von Sondermaschinen in KMU.
Spalten sind die Subsysteme der Systemstruktur, Tags zeigen den Status, und jede Karte dokumentiert ihr Element vom Konzept über die
Iterationen bis zur freigegebenen Version. Das Werkzeug ist ein Prototyp, kostenlos nutzbar (MIT-Lizenz), kann mit Docker im
Firmennetz betrieben werden und lässt sich über REST-API, Webhooks und Exporte in andere Systeme einbinden. Die Oberfläche ist auf
Deutsch und Englisch verfügbar. Die Software wurde im Auftrag der Autoren von Claude (Anthropic) als Beispielimplementierung programmiert
und ist durch automatisierte Tests abgesichert; eine Evaluation in einem Industrieprojekt steht noch aus.
