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
        "cad_image": "CAD image",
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
        "cad_image": "CAD-Bild",
    },
    "pt": {
        "overall": "Sistema completo",
        "submodule": "Submódulo",
        "concept_hint": "Ideia geral do elemento: para que serve, quais requisitos e funções ele cumpre?",
        "overall_summary": "Resumo de todo o projeto: tarefa, requisitos mais importantes e link para a documentação.",
        "submodule_summary": "Informações gerais sobre o módulo e a função que ele cumpre.",
        "element": "Primeiro elemento",
        "iteration_hint": "Documente o que foi tentado e decidido, e por quê.",
        "version_hint": "Versão liberada que é comprada ou fabricada para a máquina final.",
        "tags_column": "Tags",
        "cad_image": "Imagem CAD",
    },
}


TAGS_PT = {'task': ('Tarefa', 'O cartão é uma tarefa a ser concluída. Filtrar por esta tag gera a visão Kanban clássica.'), 'submodule': ('Submódulo', 'Marca o primeiro cartão de cada coluna. Ele descreve o módulo e a função que ele cumpre.'), 'complete_assembly': ('Sistema completo', 'O primeiro cartão da primeira coluna. Ele resume todo o projeto.'), 'waiting_approval': ('Aguardando aprovação', 'O elemento está totalmente desenvolvido e precisa ser aprovado antes de as peças serem compradas ou fabricadas.'), 'waiting_parts': ('Aguardando peças', 'Todas as peças foram compradas ou estão em fabricação. A montagem pode começar quando chegarem.'), 'testing': ('Em teste', 'Peças montadas ou demonstradores estão sendo testados.'), 'on_hold': ('Em espera', 'O trabalho está pausado; outras tarefas têm prioridade no momento.'), 'discuss': ('Discutir', 'Há uma questão em aberto sobre este cartão.'), 'rejected': ('Descartado', 'O elemento foi descartado, mas suas informações são mantidas para a documentação. Mova-o para o fim da coluna.')}


def tag_rows(lang: str):
    for pos, t in enumerate(TAGS):
        if lang == "pt":
            name, desc = TAGS_PT[t[0]]
        else:
            i = 1 if lang == "de" else 0
            name, desc = t[2 + i], t[4 + i]
        yield {"key": t[0], "color": t[1], "name": name, "description": desc, "position": pos}


# Settings of a new board (guideline activity F: customizing the guideline)
DEFAULT_SETTINGS = {
    "activities": {"A": True, "B": True, "C": True, "D": True, "E": True},
    "wip_limit": 0,            # 0 = no limit (guideline E.6 recommends but does not require a WIP limit)
    "allocation": "kanban",    # kanban | scrumban (guideline E.2, E.3)
    "sprint_weeks": 2,
}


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


# --------------------------------------------------------------------------- example: activities A, C and D
# Function analysis, system structure (function assignment, interfaces) and ideas of the example project.
# The ideas are taken from the iterations of the card "Walls for m-enclosure"; the function tree, the door variants
# and the interfaces illustrate the activities and are not part of the original development process.
_FUNCS = [  # id, parent, kind, en, de, pt
    ("f0", "", "main", "Provide an enclosed test environment for the AM machine",
     "Abgeschlossene Prüfumgebung für die AM-Maschine bereitstellen", "Fornecer um ambiente de teste fechado para a máquina de MA"),
    ("f1", "f0", "sub", "Separate printing area from surroundings", "Druckraum von der Umgebung trennen", "Separar a área de impressão do ambiente"),
    ("f1a", "f1", "sub", "Enclose AM machine", "AM-Maschine umschließen", "Envolver a máquina de MA"),
    ("f1b", "f1", "sub", "Keep temperature stable", "Temperatur stabil halten", "Manter a temperatura estável"),
    ("f1c", "f1", "sub", "Carry walls", "Wände tragen", "Sustentar as paredes"),
    ("f2", "f0", "sub", "Protect electronics", "Elektronik schützen", "Proteger a eletrônica"),
    ("f2a", "f2", "sub", "House power supply and controller", "Netzteil und Steuerung aufnehmen", "Abrigar fonte de alimentação e controlador"),
    ("f2b", "f2", "sub", "Ventilate electronics", "Elektronik belüften", "Ventilar a eletrônica"),
    ("f3", "f0", "sub", "Mount sensors and cables flexibly", "Sensoren und Kabel flexibel befestigen", "Fixar sensores e cabos de forma flexível"),
    ("f3a", "f3", "sub", "Provide mounting grid", "Befestigungsraster bereitstellen", "Oferecer grade de fixação"),
    ("f3b", "f3", "sub", "Route cables", "Kabel führen", "Conduzir os cabos"),
    ("f4", "f0", "sub", "Give access for maintenance", "Zugang für Wartung ermöglichen", "Permitir acesso para manutenção"),
    ("f4a", "f4", "sub", "Open and close access", "Zugang öffnen und schließen", "Abrir e fechar o acesso"),
    ("f4b", "f4", "sub", "Drive door", "Tür antreiben", "Acionar a porta"),
]
_COLUMN_EXTRA = [  # per example column: assigned functions, discipline
    {"function_ids": ["f0"], "discipline": {"en": "", "de": "", "pt": ""}},
    {"function_ids": ["f1a", "f1b", "f1c", "f3a", "f3b"], "discipline": {"en": "Mechanics", "de": "Mechanik", "pt": "Mecânica"}},
    {"function_ids": ["f2a", "f2b"], "discipline": {"en": "Electronics", "de": "Elektronik", "pt": "Eletrônica"}},
    {"function_ids": ["f4a", "f4b"], "discipline": {"en": "Mechatronics", "de": "Mechatronik", "pt": "Mecatrônica"}},
]
_INTERFACES = [  # column index a, b, type, en, de, pt
    (1, 3, "mechanical", "Door module mounted on the frame of the machine enclosure",
     "Türmodul am Rahmen des Maschinengehäuses befestigt", "Módulo da porta fixado na estrutura do invólucro da máquina"),
    (1, 2, "electrical", "Cable pass-through for printer and sensor cables",
     "Kabeldurchführung für Drucker- und Sensorkabel", "Passagem de cabos da impressora e dos sensores"),
    (2, 3, "electrical", "Power supply and control signal of the door motor",
     "Stromversorgung und Steuersignal des Türmotors", "Alimentação e sinal de controle do motor da porta"),
]
_IDEAS = [  # technique, status, author, en, de, pt
    ("brainstorming", "selected", MM, "PETG filament for the walls", "PETG-Filament für die Wände", "Filamento PETG para as paredes"),
    ("brainstorming", "rejected", MM, "ASA filament for the walls", "ASA-Filament für die Wände", "Filamento ASA para as paredes"),
    ("brainstorming", "selected", MM, "Multiboard grid system for the walls", "Multiboard-Raster für die Wände", "Sistema de grade Multiboard para as paredes"),
    ("brainstorming", "rejected", RV, "Multiboard tiles for the floor (not rigid enough)", "Multiboard-Platten für den Boden (nicht steif genug)",
     "Placas Multiboard para o piso (não são rígidas o suficiente)"),
    ("brainstorming", "selected", MM, "Self-designed floor panels with grid", "Selbst entworfene Bodenplatten mit Raster", "Placas de piso próprias com grade"),
]
_MORPH = [  # function id, options (en, de, pt), chosen index
    ("f1b", [("PETG walls", "PETG-Wände", "Paredes de PETG"), ("ASA walls", "ASA-Wände", "Paredes de ASA"),
             ("Insulated panels", "Isolierte Paneele", "Painéis isolados")], 0),
    ("f3a", [("Multiboard grid", "Multiboard-Raster", "Grade Multiboard"), ("Self-designed grid", "Eigenes Raster", "Grade própria"),
             ("Slots of aluminium profiles", "Nuten der Aluminiumprofile", "Ranhuras dos perfis de alumínio")], 0),
    ("f4a", [("Chain link roll-up door", "Kettentür zum Aufrollen", "Porta de elos enrolável"), ("Hinged door", "Drehtür", "Porta de abrir"),
             ("Sliding door", "Schiebetür", "Porta de correr")], 0),
]
_CHECKED = ["geometry", "material", "signals", "safety", "assembly", "operation", "maintenance", "costs", "schedule"]


def _extras(lang: str) -> dict:
    i = {"en": 0, "de": 1, "pt": 2}[lang]
    return {
        "functions": [{"id": f[0], "parent": f[1], "kind": f[2], "name": f[3 + i], "note": ""} for f in _FUNCS],
        "column_extra": [{"function_ids": c["function_ids"], "discipline": c["discipline"][lang]} for c in _COLUMN_EXTRA],
        "interfaces": [{"id": f"i{n}", "a": a, "b": b, "type": ty, "description": d[i]} for n, (a, b, ty, *d) in enumerate(_INTERFACES)],
        "ideas": [{"id": f"x{n}", "title": d[i], "description": "", "technique": tech, "status": st, "author": au,
                   "function_id": "f1b" if n < 2 else "f3a"} for n, (tech, st, au, *d) in enumerate(_IDEAS)],
        "morph": [{"function_id": fid, "options": [o[i] for o in opts], "chosen": ch} for fid, opts, ch in _MORPH],
        "req_checklist": {k: True for k in _CHECKED},
    }


# Portuguese (Brazil) version of the example
EXAMPLE_PT = {
    "name": "Invólucro para célula de teste de MA",
    "description": "Projeto de exemplo: invólucro de uma célula de teste de manufatura aditiva (impressão 3D). Retirado de um processo "
                   "de desenvolvimento exemplar; não foi desenvolvido com o guia e apenas ilustra a estrutura.",
    "task_definition": "Desenvolver um invólucro para uma célula de teste de manufatura aditiva. O invólucro separa a impressora 3D "
                       "(máquina de MA) e sua eletrônica do ambiente, mantém a área de impressão a uma temperatura estável e permite "
                       "fixar sensores e cabos de forma flexível para experimentos. Uma porta dá acesso para manutenção.",
    "context_notes": "Célula de teste de pesquisa no instituto. As peças são fabricadas internamente sempre que possível (impressão 3D, "
                     "corte a laser). Responsáveis: MM (invólucros e porta), RV (estruturas, unidade do motor), JR (eletrônica).",
    "requirements": [
        ("non_technical", "Prazo", "fixed", "Célula de teste operacional após 6 semanas", "high", "medium", "Gestão", ""),
        ("non_technical", "Custos de material", "desired", "< 1.500 €", "medium", "low", "Gestão", ""),
        ("non_technical", "Documentação", "fixed", "System-Kanban com cartões documentados", "medium", "low", "Projeto", ""),
        ("technical", "Resistência térmica das paredes", "fixed", "≥ 30 °C permanentemente", "high", "high", "Pesquisa", "Seleção de material: PETG ou ASA."),
        ("technical", "Fixação de sensores", "fixed", "Grade nas paredes e no piso", "high", "medium", "Pesquisa", ""),
        ("technical", "Gestão de cabos", "desired", "Cabos conduzidos ao longo da grade", "medium", "low", "Pesquisa", ""),
        ("technical", "Invólucro separado para a eletrônica", "fixed", "Eletrônica fora da área de impressão", "high", "medium", "Segurança", ""),
        ("technical", "Acesso para manutenção", "fixed", "Módulo de porta com abertura motorizada", "medium", "high", "Operação", "O tamanho da porta afeta a estrutura."),
    ],
}
_PT_COLS = [
    ("Invólucro para célula de teste de MA", [
        ("Invólucro para célula de teste de MA",
         "Invólucro completo da célula de teste, composto pelo invólucro da máquina de MA, pelo invólucro da eletrônica e pela porta.",
         "Invólucro modular: um invólucro para a máquina de MA e outro para a eletrônica, unidos por uma estrutura comum, com um módulo de porta motorizado."),
    ]),
    ("Invólucro da máquina de MA", [
        ("Invólucro da máquina de MA", "Invólucro em torno da impressora 3D com estrutura e paredes; atualmente em teste.", None),
        ("Estrutura do invólucro M", None, "Estrutura rígida de perfis de alumínio que sustenta as paredes do invólucro da máquina."),
        ("Paredes do invólucro M", None, "Paredes resistentes ao calor (30 °C) com uma grade flexível para fixação de sensores e gestão de cabos."),
    ]),
    ("Invólucro da eletrônica", [
        ("Invólucro da eletrônica", "Invólucro separado para fonte de alimentação e controlador; em espera até o invólucro da máquina ser testado.", None),
        ("Estrutura do invólucro E", None, "Estrutura com piso em grade para fixar os componentes eletrônicos."),
        ("Paredes do invólucro E", None, "Paredes fechadas com aberturas para cabos e ventilação."),
    ]),
    ("Porta do invólucro", [
        ("Porta do invólucro", "Módulo de porta motorizado que dá acesso à célula de teste.", None),
        ("Unidade do motor", None, "Unidade do motor que movimenta o módulo de porta de elos."),
        ("Módulo de porta de elos", None, "Porta flexível feita de elos de corrente que pode ser enrolada."),
    ]),
]
_PT_EXTRA = {
    "Paredes do invólucro M": {
        "iterations": [
            "Ideias: filamento PETG ou ASA; sistema de grade Multiboard (multiboard.io) para paredes e piso; grade própria para paredes e piso.",
            "Impressão de teste de uma placa de piso com a grade Multiboard: não é rígida o suficiente para o piso.",
        ],
        "versions": ["Filamento PETG. Grade Multiboard usada nas paredes, porque já existem suportes para a maioria dos sensores. "
                     "Placas de piso próprias, porque as placas Multiboard não são rígidas o suficiente."],
        "checklist": ["Projetar paredes", "Projetar piso", "Projetar fixação das paredes", "Projetar fixação do piso",
                      "Fabricar paredes e fixações", "Fabricar piso e fixações"],
        "links": ["Resultados de FEA", "Arquivos G-code de fabricação", "Arquivos CAD", "Desenhos técnicos"],
    },
    "Estrutura do invólucro M": {"versions": ["Estrutura de perfis de alumínio 20 × 20 mm."]},
}


def _translated_columns(cols, extra):
    out = []
    for (en_name, overall, en_cards), (name, tr_cards) in zip(EXAMPLE["columns"], cols):
        cards = []
        for c, (title, summary, concept) in zip(en_cards, tr_cards):
            c = dict(c, title=title)
            if summary is not None:
                c["summary"] = summary
            if concept is not None:
                c["concept"] = concept
            ex = extra.get(title, {})
            for key, field in (("iterations", "text"), ("versions", "text"), ("checklist", "text"), ("links", "label")):
                if key in ex:
                    c[key] = [dict(i, **{field: tx}) for i, tx in zip(c[key], ex[key])]
            cards.append(c)
        out.append((name, overall, cards))
    return out


EXAMPLE_PT["columns"] = _translated_columns(_PT_COLS, _PT_EXTRA)
for _lang, _ex in (("en", EXAMPLE), ("de", EXAMPLE_DE), ("pt", EXAMPLE_PT)):
    _ex.update(_extras(_lang))


def example(lang: str):  # noqa: F811  (replaces the two-language version above)
    return {"de": EXAMPLE_DE, "pt": EXAMPLE_PT}.get(lang, EXAMPLE)
