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
        "tags_column": "Tags",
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
        "tags_column": "Tags",
    },
}


def tag_rows(lang: str):
    i = 0 if lang == "en" else 1
    for pos, t in enumerate(TAGS):
        yield {"key": t[0], "color": t[1], "name": t[2 + i], "description": t[4 + i], "position": pos}


# Example board: enclosure of an additive manufacturing (3D printing) test cell.
# Data from the exemplary development process at the authors' institute that is used as the example in the
# guideline (Fig. E.2 and E.4). It was not developed with the guideline and only illustrates the structure.
# Dates are relative to the day the example board is created ("d+7" = in 7 days, "d-3" = 3 days ago).
MM, RV, JR = "M. Mühlfeit", "R. Vieira", "J. Rein"

EXAMPLE = {
    "name": "Enclosure for AM test cell",
    "description": "Example project: enclosure of an additive manufacturing (3D printing) test cell. Taken from an exemplary "
                   "development process; it was not developed with the guideline and only illustrates the structure.",
    "task_definition": "Develop an enclosure for an additive manufacturing test cell. The enclosure separates the 3D printer "
                       "(AM machine) and its electronics from the surroundings, keeps the printing area at a stable temperature, "
                       "and allows sensors and cables to be mounted flexibly for experiments. A door gives access for maintenance.",
    "context_notes": "Research test cell at the institute. Parts are made in-house where possible (3D printing, laser cutting). "
                     "Responsible persons: MM (enclosures and door), RV (frames, motor unit), JR (electronics).",
    "requirements": [
        # category, title, binding, value, priority, criticality, stakeholder, note
        ("non_technical", "Timeframe", "fixed", "Test cell operational after 6 weeks", "high", "medium", "Management", ""),
        ("non_technical", "Material costs", "desired", "< 1,500 €", "medium", "low", "Management", ""),
        ("non_technical", "Documentation", "fixed", "System-Kanban with documented cards", "medium", "low", "Design", ""),
        ("technical", "Heat resistance of the walls", "fixed", "≥ 30 °C permanently", "high", "high", "Research", "Material selection: PETG or ASA."),
        ("technical", "Sensor mounting", "fixed", "Grid on walls and floor", "high", "medium", "Research", ""),
        ("technical", "Cable management", "desired", "Cables routed along the grid", "medium", "low", "Research", ""),
        ("technical", "Separate electronics enclosure", "fixed", "Electronics outside the printing area", "high", "medium", "Safety", ""),
        ("technical", "Access for maintenance", "fixed", "Door module with motorized opening", "medium", "high", "Operation", "Door size affects the frame."),
    ],
    "columns": [
        ("Enclosure for AM test cell", True, [
            {"title": "Enclosure for AM test cell", "kind": "overall", "tags": ["complete_assembly", "submodule"],
             "status": "not_started", "due_date": "d+35", "assignees": [MM, RV, JR], "image": "enclosure-am-test-cell.png",
             "summary": "Complete enclosure of the test cell, consisting of the enclosure for the AM machine, the enclosure for the electronics, and the door.",
             "concept": "Modular enclosure: one enclosure each for the AM machine and the electronics, joined by a common frame, with a motorized door module."},
        ]),
        ("Enclosure for AM machine", False, [
            {"title": "Enclosure for AM machine", "kind": "submodule", "tags": ["submodule", "testing"], "status": "in_progress",
             "progress": 80, "due_date": "d-3", "assignees": [MM, JR], "image": "enclosure-am-machine.png",
             "summary": "Enclosure around the 3D printer with frame and walls; currently being tested."},
            {"title": "Frame for m-enclosure", "tags": ["task"], "status": "completed", "progress": 100, "priority": "high",
             "assignees": [RV], "image": "frame-m-enclosure.png",
             "concept": "Stiff frame made of aluminium profiles that carries the walls of the machine enclosure.",
             "versions": [{"version": "1.0", "date": "d-30", "text": "Frame made of 20 × 20 mm aluminium profiles."}]},
            {"title": "Walls for m-enclosure", "tags": ["task"], "status": "completed", "progress": 100, "priority": "high",
             "assignees": [MM, RV], "start_date": "d-40", "due_date": "d-31", "image": "walls-m-enclosure.png",
             "concept": "Heat-resistant (30 °C) walls with a flexible grid for sensor mounting and cable management.",
             "iterations": [
                 {"date": "d-38", "author": MM, "text": "Ideas: PETG or ASA filament; Multiboard (multiboard.io) grid system for the walls and floor; self-designed grid for the walls and floor."},
                 {"date": "d-35", "author": RV, "text": "Test print of a floor tile with the Multiboard grid: not rigid enough for the floor."},
             ],
             "versions": [{"version": "1.0", "date": "d-32",
                           "text": "PETG filament. Multiboard grid used for the walls, because mounting systems already exist for most of the sensors. "
                                   "Self-designed floor panels, because the Multiboard tiles are not rigid enough."}],
             "checklist": [{"text": t, "done": True} for t in ("Design walls", "Design floor", "Design wall mounting",
                                                                "Design floor mounting", "Manufacture walls and mountings",
                                                                "Manufacture floor and mountings")],
             "links": [{"label": "FEA results", "url": "file:///projects/am-test-cell/walls-m-enclosure/fea/"},
                       {"label": "Manufacturing G-code files", "url": "file:///projects/am-test-cell/walls-m-enclosure/gcode/"},
                       {"label": "CAD files", "url": "file:///projects/am-test-cell/walls-m-enclosure/cad/"},
                       {"label": "Technical drawings", "url": "file:///projects/am-test-cell/walls-m-enclosure/drawings/"}]},
        ]),
        ("Enclosure for electronics", False, [
            {"title": "Enclosure for electronics", "kind": "submodule", "tags": ["submodule", "on_hold"], "status": "not_started",
             "due_date": "d+21", "assignees": [JR], "image": "enclosure-electronics.png",
             "summary": "Separate enclosure for power supply and controller; on hold until the machine enclosure is tested."},
            {"title": "Frame for e-enclosure", "tags": ["task", "waiting_approval"], "status": "in_progress", "progress": 90,
             "due_date": "d+5", "assignees": [JR], "image": "frame-e-enclosure.png",
             "concept": "Frame with a grid floor for mounting the electronic components."},
            {"title": "Walls for e-enclosure", "tags": ["task"], "status": "not_started", "due_date": "d+14", "assignees": [JR],
             "image": "walls-e-enclosure.png", "concept": "Closed walls with openings for cables and ventilation."},
        ]),
        ("Enclosure door", False, [
            {"title": "Enclosure door", "kind": "submodule", "tags": ["submodule"], "status": "in_progress", "progress": 50,
             "due_date": "d+10", "assignees": [MM], "image": "enclosure-door.png",
             "summary": "Motorized door module that gives access to the test cell."},
            {"title": "Motor unit", "tags": ["task"], "status": "completed", "progress": 100, "assignees": [RV, MM],
             "image": "motor-unit.png", "concept": "Motor unit that moves the chain link door module."},
            {"title": "Chain link door module", "tags": ["task"], "status": "completed", "progress": 100, "assignees": [MM],
             "image": "chain-link-door-module.png", "concept": "Flexible door made of chain links that can be rolled up."},
        ]),
    ],
}


# German version of the example (names as in the German guideline figures).
EXAMPLE_DE = {
    "name": "Gehäuse für AM-Prüfstand",
    "description": "Beispielprojekt: Gehäuse eines Prüfstands für additive Fertigung (3D-Druck). Aus einem exemplarischen "
                   "Entwicklungsprozess; es wurde nicht mit dem Leitfaden entwickelt und veranschaulicht nur die Struktur.",
    "task_definition": "Für einen Prüfstand für additive Fertigung ist ein Gehäuse zu entwickeln. Das Gehäuse trennt den 3D-Drucker "
                       "(AM-Maschine) und seine Elektronik von der Umgebung, hält den Druckraum auf einer stabilen Temperatur und "
                       "ermöglicht die flexible Befestigung von Sensoren und Kabeln für Versuche. Eine Tür ermöglicht den Zugang für die Wartung.",
    "context_notes": "Forschungsprüfstand am Institut. Teile werden möglichst selbst gefertigt (3D-Druck, Laserschneiden). "
                     "Verantwortlich: MM (Gehäuse und Tür), RV (Rahmen, Motoreinheit), JR (Elektronik).",
    "requirements": [
        ("non_technical", "Zeitrahmen", "fixed", "Prüfstand nach 6 Wochen einsatzbereit", "high", "medium", "Leitung", ""),
        ("non_technical", "Materialkosten", "desired", "< 1.500 €", "medium", "low", "Leitung", ""),
        ("non_technical", "Dokumentation", "fixed", "System-Kanban mit dokumentierten Karten", "medium", "low", "Konstruktion", ""),
        ("technical", "Wärmebeständigkeit der Wände", "fixed", "≥ 30 °C dauerhaft", "high", "high", "Forschung", "Materialauswahl: PETG oder ASA."),
        ("technical", "Sensorbefestigung", "fixed", "Raster an Wänden und Boden", "high", "medium", "Forschung", ""),
        ("technical", "Kabelmanagement", "desired", "Kabel entlang des Rasters geführt", "medium", "low", "Forschung", ""),
        ("technical", "Separates Elektronikgehäuse", "fixed", "Elektronik außerhalb des Druckraums", "high", "medium", "Sicherheit", ""),
        ("technical", "Zugang für Wartung", "fixed", "Türmodul mit motorischer Öffnung", "medium", "high", "Betrieb", "Türgröße beeinflusst den Rahmen."),
    ],
}
_DE_COLS = [
    ("Gehäuse für AM-Prüfstand", [
        ("Gehäuse für AM-Prüfstand",
         "Gesamtes Gehäuse des Prüfstands, bestehend aus dem Gehäuse für die AM-Maschine, dem Gehäuse für die Elektronik und der Tür.",
         "Modulares Gehäuse: je ein Gehäuse für die AM-Maschine und die Elektronik, verbunden durch einen gemeinsamen Rahmen, mit motorisch angetriebenem Türmodul."),
    ]),
    ("Gehäuse für AM-Maschine", [
        ("Gehäuse für AM-Maschine", "Gehäuse um den 3D-Drucker mit Rahmen und Wänden; wird aktuell getestet.", None),
        ("Rahmen für M-Gehäuse", None, "Steifer Rahmen aus Aluminiumprofilen, der die Wände des Maschinengehäuses trägt."),
        ("Wände für M-Gehäuse", None, "Hitzebeständige (30 °C) Wände mit einem flexiblen Raster für Sensorbefestigung und Kabelmanagement."),
    ]),
    ("Gehäuse für Elektronik", [
        ("Gehäuse für Elektronik", "Separates Gehäuse für Netzteil und Steuerung; zurückgestellt, bis das Maschinengehäuse getestet ist.", None),
        ("Rahmen für E-Gehäuse", None, "Rahmen mit Rasterboden zur Befestigung der Elektronikkomponenten."),
        ("Wände für E-Gehäuse", None, "Geschlossene Wände mit Öffnungen für Kabel und Belüftung."),
    ]),
    ("Gehäusetür", [
        ("Gehäusetür", "Motorisch angetriebenes Türmodul, das den Zugang zum Prüfstand ermöglicht.", None),
        ("Motoreinheit", None, "Motoreinheit, die das Kettentür-Modul bewegt."),
        ("Kettentür-Modul", None, "Flexible Tür aus Kettengliedern, die aufgerollt werden kann."),
    ]),
]
_DE_EXTRA = {
    "Wände für M-Gehäuse": {
        "iterations": [
            "Ideen: PETG- oder ASA-Filament; Multiboard-Raster (multiboard.io) für Wände und Boden; selbst entworfenes Raster für Wände und Boden.",
            "Testdruck einer Bodenplatte mit Multiboard-Raster: für den Boden nicht steif genug.",
        ],
        "versions": ["PETG-Filament. Multiboard-Raster für die Wände, da für die meisten Sensoren bereits Halter existieren. "
                     "Selbst entworfene Bodenplatten, da die Multiboard-Platten nicht steif genug sind."],
        "checklist": ["Wände konstruieren", "Boden konstruieren", "Wandbefestigung konstruieren", "Bodenbefestigung konstruieren",
                      "Wände und Befestigungen fertigen", "Boden und Befestigungen fertigen"],
        "links": ["FEM-Ergebnisse", "Fertigungs-G-Code-Dateien", "CAD-Dateien", "Technische Zeichnungen"],
    },
    "Rahmen für M-Gehäuse": {"versions": ["Rahmen aus Aluminiumprofilen 20 × 20 mm."]},
}


def _german_columns():
    out = []
    for (en_name, overall, en_cards), (de_name, de_cards) in zip(EXAMPLE["columns"], _DE_COLS):
        cards = []
        for c, (title, summary, concept) in zip(en_cards, de_cards):
            c = dict(c, title=title)
            if summary is not None:
                c["summary"] = summary
            if concept is not None:
                c["concept"] = concept
            ex = _DE_EXTRA.get(title, {})
            if "iterations" in ex:
                c["iterations"] = [dict(i, text=tx) for i, tx in zip(c["iterations"], ex["iterations"])]
            if "versions" in ex:
                c["versions"] = [dict(v, text=tx) for v, tx in zip(c["versions"], ex["versions"])]
            if "checklist" in ex:
                c["checklist"] = [dict(i, text=tx) for i, tx in zip(c["checklist"], ex["checklist"])]
            if "links" in ex:
                c["links"] = [dict(i, label=tx) for i, tx in zip(c["links"], ex["links"])]
            cards.append(c)
        out.append((de_name, overall, cards))
    return out


EXAMPLE_DE["columns"] = _german_columns()


def example(lang: str):
    return EXAMPLE_DE if lang == "de" else EXAMPLE
