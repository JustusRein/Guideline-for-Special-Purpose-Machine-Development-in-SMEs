# SME Development Guideline App with System-Kanban

The *SME Development Guideline App* (German *Leitfaden-App für KMU*, Portuguese *App do Guia de Desenvolvimento para PMEs*) is an open-source
project tool that implements all activities of the *Guideline for the Development of Special-Purpose Machines in SMEs*.
Its core is the **System-Kanban**, the task board of the guideline. Its columns are the **subsystems of the system structure**, **tags** carry the status, and every **card documents its element**
from concept through iterations to the released version (Version 1.0).

This tool is a **prototype** of a free project management tool for small development teams (MIT License). It implements all
activities of the guideline, A to F, with the guideline texts, templates and the worked example, in **English, German, and
Portuguese (Brazil)**. It can be hosted inside a company network at no cost and integrated into other systems through a REST API,
webhooks, and exports.

> **Origin.** The software was programmed by Claude (Anthropic), an AI model, as an exemplary implementation on behalf of the
> authors of the guideline. It is covered by an automated test suite but has not yet been evaluated in an industrial project.
> Licensed under the MIT License (see `LICENSE` in the repository root).

![System view](docs/board.png)

## Features

| Guideline | In the software |
| --- | --- |
| Introduction, process model, V-model, all chapters | **Guide view**: summaries of all chapters (theory/task), phases, links to the complete guideline as PDF in three languages; every activity view shows the matching chapters |
| A Idea generation | **Ideas view**: catalog of the creativity techniques with category, group size, time, result, strengths, weaknesses and instructions, filter by purpose; list of ideas with technique, function and status; an idea becomes a card with one click; **morphological box** with the functions of the function analysis |
| B.1 Checklist for requirements | Checklist with the main headings for setting up a requirements list; typical requirements from the appendix of the guideline can be loaded as a starting point |
| C Function analysis | **Functions view**: function tree with main and subfunctions, “How?” adds a subfunction, “Why?” a more abstract function above; shows which subsystem each function is assigned to |
| D System structure | **Structure view**: subsystems with discipline and assigned functions, warning for functions not yet assigned, interfaces (mechanical, electrical, data) and an overview diagram; every subsystem is a column of the System-Kanban |
| F Customizing the guideline | **Customize view**: show or hide activities, Kanban or Scrumban with sprint length, optional WIP limit (shown in the task view), language of the documentation, **company templates** (save a board with structure and typical requirements and start new boards from it) |
| Task definition and requirements list (activity B) | **Project view**: task definition, requirements list with automatic numbering (A, B, C … / 1, 2, 3 …), fixed/desired, value, priority, criticality, stakeholder, notes |
| Columns = subsystems, leftmost column = overall system (E.4) | Columns are created from the system structure; the overall-system column always stays first |
| First card of each column describes the submodule | Submodule card is created with each column, stays on top, and is renamed with its column |
| Tags instead of status columns (E.5) | Recommended tags in English or German, editable colours and descriptions, filter by tag |
| Filter by “Task” for the classic Kanban view (E.1) | **Task view**: classic Kanban status view with the columns On hold, Not started, In progress, Testing, Waiting for approval, Completed; task cards only or all cards; drag & drop changes status and tags |
| Card stores responsible persons, subsystem, status, priority, and dates | Card fields incl. progress, start and due date (overdue cards are highlighted) |
| Notes structured as Concept → Iterations → Version 1.0 (E.7) | Dedicated sections; iterations as a dated timeline; several released versions (1.0, 1.1, 2.0) |
| Checklist and attachments (CAD files, drawings) | Checklist, file upload with image preview, links to file locations |
| Linked text document: submodules = chapters, cards = sub-chapters | **Documentation view** generated from the board, incl. task definition and requirements; export as Markdown or printable HTML (PDF) |
| Template board (E.8, Fig. E.5) | Board templates: guideline template (overall system, submodules, element card with concept/iterations/version, and a *Tags* column with one explanation card per tag), empty board, filled example |
| Export as table | CSV (Excel), JSON, complete backup as ZIP including all files, import of JSON and ZIP |

The user interface is in **English by default**; German and Portuguese (Brazil) can be selected with the language button (*EN/DE/PT*) and
are remembered per browser.
The **example project** is the enclosure of the additive manufacturing (3D printer) test cell from the guideline, with all four
subsystems (overall system, enclosure for the AM machine, enclosure for the electronics, enclosure door), ten cards with CAD images,
task definition, and requirements list. It also contains ideas, a morphological box, the function tree, the assignment of the functions to the subsystems,
and the interfaces. It is created automatically on the first start (in English; `SK_SEED_LANGUAGE=de` or `pt` for German or
Portuguese) and can be created again in the current language via *New board → Example*. Ready-made backups for import are in [`examples/`](examples/).
The System-Kanban figures of the guideline (E.1, E.2, E.4, E.5 and the card templates in the appendix) are screenshots of this example.

Additional features: **AI integration** (project context, built-in assistant, MCP server for AI tools), full-text search, filter by
person, history of every change, drag & drop of cards and columns, automatic refresh when colleagues change the board,
English, German, and Portuguese (Brazil) user interface, light and dark mode.

![Project view](docs/project.png)

## Quick start

### Docker (recommended)

Requirements: Docker Desktop (Windows/macOS) or Docker Engine (Linux), and Python 3 for the start script.

```bash
python docker_up.py            # Windows: double-click docker-start.bat · Linux/macOS: ./docker-start.sh
```

The start script

1. searches a **free, rarely used localhost port** (from 28780 on; the next free one is used if it is taken),
2. writes it to `.env` and starts the container with `docker compose up -d --build`,
3. waits until the web API answers and opens the browser:

```
  the software is running in Docker
  Open:   http://localhost:28780
  API:    http://localhost:28780/api/docs
  MCP:    http://localhost:28780/mcp
  Data:   Docker volume 'kanban-data' (kept when the container is stopped)
```

By default the port is only bound to `127.0.0.1`, i.e. the tool is reachable only on this computer.

| Command | Effect |
| --- | --- |
| `python docker_up.py --network` | reachable from other computers in the company network |
| `python docker_up.py --port 31415` | preferred port |
| `python docker_up.py --token <secret>` | require an access token |
| `python docker_up.py --logs` | show the server log |
| `python docker_up.py --stop` | stop the container (data is kept) |

Without the script, `docker compose up -d --build` uses `http://localhost:28780`; change it with `SK_PORT=31415 docker compose up -d`.
The container restarts automatically with Docker.

### Without Docker

**Windows:** double-click `start.bat`. **Linux/macOS:** run `./start.sh`. On the first start, a virtual environment is created and
the required packages are installed (Python ≥ 3.10). The starter also checks which port is free (from 28780 on), starts the server
there, and opens the browser. Options: `--network`, `--port 31415`, `--data D:\\Kanban`, `--no-browser`.

## Data storage and backup

All data is stored in one place (in Docker the volume `kanban-data`, without Docker the folder `data/` next to `run.py`):

* `system-kanban.sqlite3` – boards, columns, cards, requirements, tags, history
* `uploads/` – uploaded files (stored under random names; the original file name is kept in the database)

The location and the used space are shown under *⋯ → Board settings*. For a backup, copy the folder while the server is stopped (Docker: `docker run --rm -v system-kanban_kanban-data:/data -v "$PWD":/b alpine tar czf /b/kanban-backup.tgz /data`),
or download *⋯ → Complete backup (ZIP with files)* per board. A ZIP backup can be imported on any installation
(*⋯ → Import board*) and also contains the generated documentation as Markdown.

## Configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `SK_DATA_DIR` | `./data` | Folder for the database and uploads |
| `SK_PORT` | `28780` | Preferred host port (`docker_up.py`, `run.py`, `docker compose`) |
| `SK_BIND` | `127.0.0.1` | Host address of the Docker port (`0.0.0.0` = whole network) |
| `SK_ACCESS_TOKEN` | *(empty)* | Optional shared access token. Users sign in once; API and MCP clients send `Authorization: Bearer <token>` |
| `SK_MAX_UPLOAD_MB` | `50` | Maximum size of an uploaded file |
| `SK_SEED_EXAMPLE` | `1` | Create the example project on the first start (`0` = start empty) |
| `SK_SEED_LANGUAGE` | `en` | Language of the example project created on the first start (`en`, `de` or `pt`) |
| `SK_LLM_BASE_URL` | *(empty)* | OpenAI-compatible API for the built-in assistant, e.g. `http://localhost:11434/v1` (Ollama) |
| `SK_LLM_MODEL` | *(empty)* | Model name, e.g. `llama3.1` |
| `SK_LLM_API_KEY` | *(empty)* | API key, if the service needs one |

For user accounts and single sign-on, run the software behind a reverse proxy of your company (e.g. OAuth2 Proxy, Authelia,
or your existing SSO). The display name in the history is set by each user in the browser.
Use HTTPS when the tool is reachable from outside a trusted network.

## Working with AI tools

The **AI view** of a board shows the *project context*: task definition, requirements, system structure with all cards
(status, concept, latest iteration, released version, open checklist items), and recent changes, in a compact Markdown form.
There are three ways to continue working with AI:

1. **Copy the context** into any AI chat, or fetch it from `/api/boards/{id}/context.md`.
2. **Built-in project assistant.** Set `SK_LLM_BASE_URL` and `SK_LLM_MODEL`. Any OpenAI-compatible service works; for
   confidential development data, a model operated on premises (e.g. Ollama, LM Studio, vLLM) is recommended:
   ```bash
   ollama pull llama3.1
   # Docker: add to .env, then run python docker_up.py again
   SK_LLM_BASE_URL=http://host.docker.internal:11434/v1
   SK_LLM_MODEL=llama3.1
   ```
3. **MCP server for AI tools.** The software provides a [Model Context Protocol](https://modelcontextprotocol.io) server at
   `/mcp`. Connected tools can read the context and continue working on the board. Every change appears in the history as
   “AI assistant (MCP)”.
   * Claude Code: `claude mcp add --transport http system-kanban http://localhost:28780/mcp`
   * Claude Desktop and other stdio clients: use the bridge `mcp_stdio.py` (standard library only):
     ```json
     "mcpServers": {
       "system-kanban": {
         "command": "python",
         "args": ["C:/path/to/system-kanban/mcp_stdio.py"],
         "env": {"SK_URL": "http://localhost:28780"}
       }
     }
     ```
   Tools: `list_boards`, `get_project_context`, `search_cards`, `get_card`, `list_requirements`, `create_card`, `update_card`
   (status, tags, checklist, released version), `add_iteration`, `move_card`, `add_subsystem`, `add_requirement`,
   `update_project_context`.

Only connect AI services that are allowed to process your development data.

## Integration with other systems

* **REST API** with interactive documentation at `/api/docs` (OpenAPI schema at `/api/openapi.json`): boards, columns,
  cards, requirements, tags, attachments, and history can be read and changed.
* **Webhooks** (per board, *⋯ → Integration & API*): every change is sent as JSON via `POST`.
  With a secret, the request carries the header `X-SystemKanban-Signature: sha256=<HMAC>`.
* **Exports**: `export.json`, `export.csv`, `backup.zip`, `documentation.md`, `documentation.html`, `context.md`.

```bash
# create a card in column 5 of board 1
curl -X POST http://localhost:28780/api/boards/1/cards \
     -H "Content-Type: application/json" -H "X-User: Jane Doe" \
     -d '{"column_id": 5, "title": "Gripper finger", "priority": "high"}'
```

## Development

```bash
pip install -r requirements-dev.txt
pytest -q
```

| File | Purpose |
| --- | --- |
| `docker_up.py` | Docker starter: free, rarely used port, `docker compose up`, health check |
| `run.py` | Starter without Docker: free-port detection, data folder, browser |
| `app/main.py` | FastAPI application: REST API, exports, backup, webhooks |
| `app/db.py` | SQLite storage (one connection per thread, WAL mode, automatic migrations) |
| `app/docs.py` | Documentation, HTML export and project context |
| `app/mcp.py`, `mcp_stdio.py` | MCP server and stdio bridge |
| `app/ai.py` | Built-in assistant (OpenAI-compatible API) |
| `app/static/` | User interface: plain HTML, CSS, and JavaScript without a build step; `guide.js` holds the guideline content in three languages |
| `app/templates.py` | Tags, board templates and the example project in three languages |
| `app/guideline/` | PDF files of the guideline served in the guide view |

## Screenshots

| Guide view | A Ideas and creativity techniques |
| --- | --- |
| ![Guide](docs/guide.png) | ![Ideas](docs/ideas.png) |
| **C Function analysis** | **D System structure** |
| ![Functions](docs/functions.png) | ![Structure](docs/structure.png) |
| **Card with concept, iterations and released version** | **Task view** |
| ![Card](docs/card.png) | ![Task view](docs/task-view.png) |
| **F Customize** | |
| ![Customize](docs/custom.png) | |

---

### Kurzbeschreibung (Deutsch)

Die *Leitfaden-App für KMU* (mit System-Kanban) ist ein Open-Source-Projektwerkzeug, das den Leitfaden zur Entwicklung von Sondermaschinen in KMU umsetzt.
Im Kern steht das System-Kanban.
Spalten sind die Subsysteme der Systemstruktur, Tags zeigen den Status, und jede Karte dokumentiert ihr Element vom Konzept über die
Iterationen bis zur freigegebenen Version. Darüber hinaus setzt die Software alle Aktivitäten des Leitfadens um: Leitfadenansicht mit
allen Kapiteln, Ideenfindung mit Katalog der Kreativitätstechniken und morphologischem Kasten (A), Aufgabenstellung, Checkliste und
Anforderungsliste (B), Funktionsanalyse als Funktionsbaum (C), Systemstruktur mit Funktionszuordnung und Schnittstellen (D) und
Anpassung mit Unternehmensvorlagen, Kanban/Scrumban und WIP-Limit (F).
Das Werkzeug ist ein Prototyp und kostenlos nutzbar (MIT-Lizenz). Start unter Windows per Doppelklick auf `start.bat`; der Starter
sucht automatisch einen freien Port und öffnet den Browser. Für den Betrieb im Firmennetz gibt es `--network` oder Docker.
Beim ersten Start wird das Beispielprojekt aus dem Leitfaden angelegt (Gehäuse für den AM-Prüfstand mit allen Subsystemen; Sicherungen zum Import auf Deutsch, Englisch und Portugiesisch im Ordner `examples/`). Daten liegen in einem Ordner (SQLite-Datenbank und Dateien); pro Board kann eine vollständige ZIP-Sicherung erstellt werden.
KI-Werkzeuge lassen sich über den Projektkontext, einen eingebauten Assistenten (z. B. mit einem lokalen Sprachmodell) und einen
MCP-Server einbinden. Die Oberfläche ist auf Englisch, Deutsch und Portugiesisch (Brasilien) verfügbar. Die Software wurde im Auftrag der Autoren von Claude (Anthropic) als Beispielimplementierung programmiert
und ist durch automatisierte Tests abgesichert; eine Evaluation in einem Industrieprojekt steht noch aus.
