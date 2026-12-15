"""Default tags, board templates and the example board.

Tag set and card structure follow chapter E of the guideline
("Task Planning and Documentation").
"""

TAGS = [
    # key, colour, en name, de name, en description, de description
    ("task", "#2563eb", "Task", "Task",
     "The card is a task that needs to be completed. Filter by this tag for the classic Kanban view.",
     "Die Karte ist eine zu erledigende Aufgabe. Nach diesem Tag filtern ergibt die klassische Kanban-Ansicht."),
    ("submodule", "#0f766e", "Submodule", "Submodul",
     "Marks the first card of each column. It describes the module and the function it fulfills.",
     "Markiert die erste Karte jeder Spalte. Sie beschreibt das Modul und die Funktion, die es erfüllt."),
    ("complete_assembly", "#7c3aed", "Complete Assembly", "Gesamtanlage",
     "The first card of the first column. It summarizes the entire project.",
     "Die erste Karte der ersten Spalte. Sie fasst das Gesamtprojekt zusammen."),
    ("waiting_approval", "#d97706", "Waiting for Approval", "Warte auf Freigabe",
     "The element is fully developed and must be approved before parts are ordered or manufactured.",
     "Das Element ist fertig entwickelt und muss freigegeben werden, bevor Teile bestellt oder gefertigt werden."),
    ("waiting_parts", "#ca8a04", "Waiting for Parts", "Warte auf Teile",
     "All parts are ordered or in production. Assembly can start once they have arrived.",
     "Alle Teile sind bestellt oder in Fertigung. Nach dem Eintreffen kann montiert werden."),
    ("testing", "#0891b2", "Testing", "Testen",
     "Assembled parts or demonstrators are being tested.",
     "Montierte Teile oder Demonstratoren werden getestet."),
    ("on_hold", "#6b7280", "On Hold", "Zurückgestellt",
     "Work is paused; other tasks currently have priority.",
     "Die Arbeit ruht; andere Aufgaben haben aktuell Vorrang."),
    ("discuss", "#db2777", "Discuss", "Besprechen",
     "There is an open question about this card.",
     "Zu dieser Karte besteht eine offene Frage."),
    ("rejected", "#991b1b", "Rejected", "Verworfen",
     "The element was discarded, but its information is kept for documentation. Move it to the end of the column.",
     "Das Element wurde verworfen, die Informationen bleiben zur Dokumentation erhalten. Ans Spaltenende verschieben."),
]

TEXT = {
    "en": {
        "overall": "Overall system",
        "submodule": "Submodule",
        "concept_hint": "General idea of the element: what is it for, which requirements and functions does it fulfill?",
        "overall_summary": "Summary of the entire project: task, most important requirements, and link to the documentation.",
        "submodule_summary": "General information about the module and the function it fulfills.",
        "element": "First element",
        "iteration_hint": "Document what you tried, decided, and why.",
        "version_hint": "Released version that is ordered or manufactured for the final machine.",
    },
    "de": {
        "overall": "Gesamtsystem",
        "submodule": "Submodul",
        "concept_hint": "Grobe Idee des Elements: Wozu dient es, welche Anforderungen und Funktionen erfüllt es?",
        "overall_summary": "Zusammenfassung des Gesamtprojekts: Aufgabe, wichtigste Anforderungen und Link zur Dokumentation.",
        "submodule_summary": "Allgemeine Informationen über das Modul und die Funktion, die es erfüllt.",
        "element": "Erstes Element",
        "iteration_hint": "Dokumentieren, was versucht und entschieden wurde und warum.",
        "version_hint": "Freigegebene Version, die für die fertige Anlage bestellt oder gefertigt wird.",
    },
}


def tag_rows(lang: str):
    i = 0 if lang == "en" else 1
    for pos, t in enumerate(TAGS):
        yield {"key": t[0], "color": t[1], "name": t[2 + i], "description": t[4 + i], "position": pos}


EXAMPLE = {
    "name": "Example: Enclosure for an additive manufacturing test cell",
    "description": "Exemplary board based on the example used in the guideline. It was not developed with the guideline and only illustrates the structure.",
    "task_definition": "Develop an enclosure for a 3D printer in an additive manufacturing test cell. The enclosure keeps the temperature "
                       "inside constant, protects the surroundings from particles, and allows sensors to be mounted flexibly for experiments.",
    "context_notes": "Prototype for a research test cell. Parts are manufactured in-house where possible (3D printing, sheet metal).",
    "requirements": [
        # category, title, binding, value, priority, criticality, stakeholder, note
        ("non_technical", "Timeframe", "fixed", "Operational by end of March", "high", "medium", "Management", ""),
        ("non_technical", "Material costs", "desired", "< 2,000 €", "medium", "low", "Management", ""),
        ("non_technical", "Documentation", "fixed", "System-Kanban with linked documentation", "medium", "low", "Design", ""),
        ("technical", "Inside temperature", "fixed", "50 °C ± 2 K", "high", "high", "Research", "Walls must withstand 50 °C permanently."),
        ("technical", "Sensor mounting", "fixed", "Grid on all walls", "high", "medium", "Research", ""),
        ("technical", "Access for maintenance", "desired", "Door ≥ 600 mm wide", "medium", "high", "Operation", "Door size affects the frame."),
        ("technical", "Particle filter", "fixed", "Filter class H13", "high", "medium", "Safety", ""),
    ],
    "columns": [
        ("Enclosure for AM test cell", True, [
            {"title": "Enclosure for AM test cell", "kind": "overall", "tags": ["submodule", "complete_assembly"],
             "summary": "Enclosure that keeps a 3D printer at a constant temperature and allows sensors to be mounted flexibly.",
             "concept": "Closed, heat-resistant enclosure with good access for maintenance and a flexible grid for sensors."},
            {"title": "Turntable", "tags": ["task", "testing"], "status": "in_progress", "progress": 70,
             "summary": "Rotating base plate for access from all sides."},
        ]),
        ("Walls", False, [
            {"title": "Walls", "kind": "submodule", "tags": ["submodule"], "summary": "Side walls, rear wall, and floor of the enclosure."},
            {"title": "Walls for enclosure", "tags": ["task", "waiting_parts"], "status": "in_progress", "progress": 80,
             "priority": "high", "assignees": ["A. Developer"],
             "concept": "Heat-resistant walls (50 °C) with a flexible grid for mounting sensors.",
             "iterations": [
                 {"date": "2026-01-12", "author": "A. Developer", "text": "Ideas: PETG or ABS filament; grid system for walls and floor."},
                 {"date": "2026-01-20", "author": "A. Developer", "text": "Test print of a wall segment in PETG: sufficiently stiff, no warping."},
             ],
             "versions": [{"version": "1.0", "date": "2026-02-02",
                           "text": "Walls printed from PETG with an integrated mounting grid. Floor panels designed separately, because the grid alone was not stiff enough."}],
             "checklist": [{"text": "Design wall segments", "done": True}, {"text": "Print test segment", "done": True},
                           {"text": "Order filament", "done": True}, {"text": "Assemble walls", "done": False}]},
            {"title": "Floor panels", "tags": ["task"], "status": "not_started", "priority": "medium"},
        ]),
        ("Door", False, [
            {"title": "Door", "kind": "submodule", "tags": ["submodule"], "summary": "Front door with window and hinge."},
            {"title": "Hinge and lock", "tags": ["task", "waiting_approval"], "status": "in_progress", "progress": 90},
            {"title": "Acrylic window", "tags": ["task", "discuss"], "status": "not_started"},
            {"title": "Sliding door concept", "tags": ["rejected"], "status": "completed",
             "concept": "Sliding door to save space in front of the cell.",
             "versions": [{"version": "–", "date": "2026-01-15", "text": "Rejected: not enough space for the rail at the side of the cell."}]},
        ]),
        ("Ventilation", False, [
            {"title": "Ventilation", "kind": "submodule", "tags": ["submodule"], "summary": "Keeps the temperature constant and removes particles."},
            {"title": "Fan and filter", "tags": ["task"], "status": "not_started", "priority": "high"},
            {"title": "Temperature control", "tags": ["task", "on_hold"], "status": "not_started"},
        ]),
        ("Electrical cabinet", False, [
            {"title": "Electrical cabinet", "kind": "submodule", "tags": ["submodule"], "summary": "Power supply, controller, and sensor connections."},
            {"title": "Wiring diagram", "tags": ["task"], "status": "completed", "progress": 100},
            {"title": "Sensor connections", "tags": ["task"], "status": "in_progress", "progress": 30},
        ]),
    ],
}
