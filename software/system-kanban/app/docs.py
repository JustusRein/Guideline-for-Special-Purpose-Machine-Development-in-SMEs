"""Documentation exports.

The documentation follows the "linked text document" of the guideline:
the submodules (columns) are the main chapters, the cards are the sub-chapters,
and every card is documented as Concept → Iterations → Released version.
"""
import html
import re

L = {
    "en": {"not_started": "Not started", "in_progress": "In progress", "completed": "Completed",
           "low": "low", "medium": "medium", "high": "high", "urgent": "urgent",
           "s0": "0 Task and requirements", "task": "Task definition", "nontech": "Non-technical requirements", "tech": "Technical requirements",
           "head": ["No.", "Requirement", "F/D", "Value", "Priority", "Criticality", "Stakeholder", "Note / fulfillment"],
           "fd": {"fixed": "F", "desired": "D"}, "legend": "F = fixed requirement, D = desired requirement (wish).",
           "funcs": "Function analysis", "struct": "System structure", "subsystem": "Subsystem", "discipline": "Discipline",
           "functions": "Functions", "interfaces": "Interfaces", "ideas": "Ideas and solution variants", "morph": "Morphological box",
           "chosen": "chosen", "idea_status": {"open": "open", "selected": "selected", "rejected": "rejected"},
           "if_type": {"mechanical": "mechanical", "electrical": "electrical", "data": "data / signal", "other": "other"},
           "status": "Status", "priority": "Priority", "tags": "Tags", "responsible": "Responsible", "due": "Due",
           "concept": "Concept", "iterations": "Iterations", "version": "Version", "attachment": "Attachment", "doc": "Documentation",
           "title_suffix": "Documentation", "main": "main function"},
    "de": {"not_started": "Nicht begonnen", "in_progress": "In Bearbeitung", "completed": "Abgeschlossen",
           "low": "niedrig", "medium": "mittel", "high": "hoch", "urgent": "dringend",
           "s0": "0 Aufgabenstellung und Anforderungen", "task": "Aufgabenstellung", "nontech": "Nichttechnische Anforderungen",
           "tech": "Technische Anforderungen",
           "head": ["Nr.", "Anforderung", "F/W", "Wert", "Priorität", "Kritikalität", "Stakeholder", "Anmerkung / Erfüllung"],
           "fd": {"fixed": "F", "desired": "W"}, "legend": "F = Festforderung, W = Wunschforderung.",
           "funcs": "Funktionsanalyse", "struct": "Systemstruktur", "subsystem": "Subsystem", "discipline": "Disziplin",
           "functions": "Funktionen", "interfaces": "Schnittstellen", "ideas": "Ideen und Lösungsvarianten", "morph": "Morphologischer Kasten",
           "chosen": "gewählt", "idea_status": {"open": "offen", "selected": "ausgewählt", "rejected": "verworfen"},
           "if_type": {"mechanical": "mechanisch", "electrical": "elektrisch", "data": "Daten / Signal", "other": "sonstige"},
           "status": "Status", "priority": "Priorität", "tags": "Tags", "responsible": "Verantwortlich", "due": "Fällig",
           "concept": "Konzept", "iterations": "Iterationen", "version": "Version", "attachment": "Anhang", "doc": "Dokumentation",
           "title_suffix": "Dokumentation", "main": "Hauptfunktion"},
    "pt": {"not_started": "Não iniciado", "in_progress": "Em andamento", "completed": "Concluído",
           "low": "baixa", "medium": "média", "high": "alta", "urgent": "urgente",
           "s0": "0 Tarefa e requisitos", "task": "Definição da tarefa", "nontech": "Requisitos não técnicos", "tech": "Requisitos técnicos",
           "head": ["Nº", "Requisito", "F/D", "Valor", "Prioridade", "Criticidade", "Stakeholder", "Observação / atendimento"],
           "fd": {"fixed": "F", "desired": "D"}, "legend": "F = requisito fixo, D = requisito desejável.",
           "funcs": "Análise de funções", "struct": "Estrutura do sistema", "subsystem": "Subsistema", "discipline": "Disciplina",
           "functions": "Funções", "interfaces": "Interfaces", "ideas": "Ideias e variantes de solução", "morph": "Matriz morfológica",
           "chosen": "escolhida", "idea_status": {"open": "aberta", "selected": "selecionada", "rejected": "descartada"},
           "if_type": {"mechanical": "mecânica", "electrical": "elétrica", "data": "dados / sinal", "other": "outra"},
           "status": "Status", "priority": "Prioridade", "tags": "Tags", "responsible": "Responsáveis", "due": "Prazo",
           "concept": "Conceito", "iterations": "Iterações", "version": "Versão", "attachment": "Anexo", "doc": "Documentação",
           "title_suffix": "Documentação", "main": "função principal"},
}
STATUS = L["en"]


def _l(board):
    return L.get(board.get("language") or "en", L["en"])


def _ordered(board):
    tagname = {t["id"]: t["name"] for t in board["tags"]}
    rejected = {t["id"] for t in board["tags"] if t.get("key") == "rejected"}
    for col in board["columns"]:
        cards = [c for c in board["cards"] if c["column_id"] == col["id"]]
        cards.sort(key=lambda c: (c["kind"] not in ("overall", "submodule"), bool(set(c["tags"]) & rejected), c["position"]))
        yield col, cards, tagname


BINDING = {"fixed": "F", "desired": "D"}


def requirements_table(reqs, tx=None) -> list:
    tx = tx or L["en"]
    if not reqs:
        return []
    out = ["| " + " | ".join(tx["head"]) + " |", "| " + " | ".join("---" for _ in tx["head"]) + " |"]
    for r in reqs:
        note = " ".join(x for x in (r.get("note", ""), r.get("fulfillment", "")) if x)
        cells = [r["code"], r["title"], tx["fd"].get(r["binding"], r["binding"]), r["value"], tx.get(r["priority"], r["priority"]),
                 tx.get(r["criticality"], r["criticality"]), r["stakeholder"], note]
        out.append("| " + " | ".join(str(c).replace("|", "/").replace("\n", " ") for c in cells) + " |")
    return out + ["", tx["legend"], ""]


def function_tree(functions, parent="", depth=0, tx=None) -> list:
    tx = tx or L["en"]
    out = []
    for f in functions:
        if (f.get("parent") or "") == parent:
            main = f" *({tx['main']})*" if f.get("kind") == "main" else ""
            note = f": {f['note']}" if f.get("note") else ""
            out.append("  " * depth + f"- {f.get('name', '')}{main}{note}")
            out += function_tree(functions, f["id"], depth + 1, tx)
    return out


def activity_sections(board, tx) -> list:
    """Function analysis (C), system structure (D) and ideas (A) as chapters of the documentation."""
    out = []
    funcs = board.get("functions") or []
    fname = {f["id"]: f.get("name", "") for f in funcs}
    if funcs:
        out += [f"## {tx['funcs']}", ""] + function_tree(funcs, tx=tx) + [""]
    cols = board.get("columns") or []
    if any(c.get("function_ids") or c.get("discipline") for c in cols) or board.get("interfaces"):
        out += [f"## {tx['struct']}", ""]
        for c in cols:
            if c.get("name") == "Tags" and not c.get("function_ids"):
                continue
            extra = []
            if c.get("discipline"):
                extra.append(f"{tx['discipline']}: {c['discipline']}")
            fs = [fname[i] for i in c.get("function_ids") or [] if i in fname]
            if fs:
                extra.append(f"{tx['functions']}: " + "; ".join(fs))
            out.append(f"- **{c['name']}**" + (" · " + " · ".join(extra) if extra else ""))
        colname = {c["id"]: c["name"] for c in cols}
        ifs = board.get("interfaces") or []
        if ifs:
            out += ["", f"**{tx['interfaces']}**", ""]
            for i in ifs:
                out.append(f"- {colname.get(i.get('a'), '?')} ↔ {colname.get(i.get('b'), '?')} "
                           f"({tx['if_type'].get(i.get('type'), i.get('type', ''))}): {i.get('description', '')}")
        out.append("")
    ideas = board.get("ideas") or []
    morph = [m for m in board.get("morph") or [] if m.get("options")]
    if ideas or morph:
        out += [f"## {tx['ideas']}", ""]
        for i in ideas:
            st = tx["idea_status"].get(i.get("status", "open"), i.get("status", ""))
            out.append(f"- {i.get('title', '')} *({st}{', ' + i['technique'] if i.get('technique') else ''})*"
                       + (f": {i['description']}" if i.get("description") else ""))
        if morph:
            out += ["", f"**{tx['morph']}**", ""]
            for m in morph:
                opts = [(f"**{o}** ({tx['chosen']})" if n == m.get("chosen") else o) for n, o in enumerate(m["options"])]
                out.append(f"- {fname.get(m.get('function_id'), m.get('function_id', ''))}: " + " | ".join(opts))
        out.append("")
    return out


def board_to_markdown(board: dict) -> str:
    tx = _l(board)
    out = [f"# {board['name']}", ""]
    if board.get("description"):
        out += [board["description"], ""]
    if board.get("task_definition") or board.get("requirements"):
        out += [f"## {tx['s0']}", ""]
        if board.get("task_definition"):
            out += [f"**{tx['task']}**", "", board["task_definition"], ""]
        reqs = board.get("requirements", [])
        for cat, label in (("non_technical", tx["nontech"]), ("technical", tx["tech"])):
            part = [r for r in reqs if r["category"] == cat]
            if part:
                out += [f"**{label}**", ""] + requirements_table(part, tx)
    out += activity_sections(board, tx)
    for ci, (col, cards, tagname) in enumerate(_ordered(board), 1):
        out += [f"## {ci} {col['name']}", ""]
        if col.get("description"):
            out += [col["description"], ""]
        si = 0
        for c in cards:
            head = c["kind"] in ("overall", "submodule") and c["title"] == col["name"]
            if not head:
                si += 1
                out += [f"### {ci}.{si} {c['title']}", ""]
            meta = [] if head else [f"{tx['status']}: {tx.get(c['status'], c['status'])}",
                                    f"{tx['priority']}: {tx.get(c['priority'], c['priority'])}"]
            if c["tags"] and not head:
                meta.append(f"{tx['tags']}: " + ", ".join(tagname[t] for t in c["tags"]))
            if c["assignees"]:
                meta.append(f"{tx['responsible']}: " + ", ".join(c["assignees"]))
            if c["due_date"]:
                meta.append(f"{tx['due']}: {c['due_date']}")
            if meta:
                out += ["*" + " · ".join(meta) + "*", ""]
            if c["summary"]:
                out += [c["summary"], ""]
            if c["concept"]:
                out += [f"**{tx['concept']}**", "", c["concept"], ""]
            if c["iterations"]:
                out += [f"**{tx['iterations']}**", ""]
                for it in c["iterations"]:
                    who = f" ({it.get('author')})" if it.get("author") else ""
                    out.append(f"- {it.get('date', '')}{who}: {it.get('text', '')}")
                out.append("")
            for v in c["versions"]:
                out += [f"**{tx['version']} {v.get('version', '')}**" + (f" ({v['date']})" if v.get("date") else ""), "", v.get("text", ""), ""]
            if c["checklist"]:
                out += [f"- [{'x' if i.get('done') else ' '}] {i.get('text', '')}" for i in c["checklist"]] + [""]
            if c["attachments"] or c["links"] or c["doc_link"]:
                refs = [f"- {tx['attachment']}: {a['filename']}" for a in c["attachments"]]
                refs += [f"- [{l.get('label') or l.get('url')}]({l.get('url')})" for l in c["links"]]
                if c["doc_link"]:
                    refs.append(f"- [{tx['doc']}]({c['doc_link']})")
                out += refs + [""]
    return "\n".join(out).rstrip() + "\n"


def md_to_html(md: str) -> str:
    """Tiny Markdown renderer for the export (headings, emphasis, lists, links, check boxes)."""
    lines, out, in_list, in_table = md.split("\n"), [], False, False
    for ln in lines:
        if ln.startswith("| "):
            cells = [html.escape(c.strip()) for c in ln.strip().strip("|").split("|")]
            if set("".join(cells)) <= set("- "):
                continue
            if not in_table:
                out.append("<table><tr>" + "".join(f"<th>{c}</th>" for c in cells) + "</tr>")
                in_table = True
            else:
                out.append("<tr>" + "".join(f"<td>{c}</td>" for c in cells) + "</tr>")
            continue
        if in_table:
            out.append("</table>")
            in_table = False
        e = html.escape(ln)
        e = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", e)
        e = re.sub(r"(?<!\*)\*(?!\s)(.+?)\*", r"<em>\1</em>", e)
        e = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2">\1</a>', e)
        m = re.match(r"^(#{1,6}) (.*)", ln)
        depth = (len(ln) - len(ln.lstrip(" "))) // 2
        if ln.lstrip().startswith("- ") and depth:
            ln = ln.lstrip()
            e = "&nbsp;" * (4 * depth) + html.escape(ln)
            e = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", e)
            e = re.sub(r"(?<!\*)\*(?!\s)(.+?)\*", r"<em>\1</em>", e)
            e = "- " + e.replace("- ", "", 1)
        is_item = ln.startswith("- ")
        if in_list and not is_item:
            out.append("</ul>")
            in_list = False
        if m:
            n = len(m.group(1))
            out.append(f"<h{n}>{e[n + 1:]}</h{n}>")
        elif is_item:
            if not in_list:
                out.append("<ul>")
                in_list = True
            item = e[2:].replace("[x]", "☑", 1).replace("[ ]", "☐", 1)
            out.append(f"<li>{item}</li>")
        elif ln.strip():
            out.append(f"<p>{e}</p>")
    if in_list:
        out.append("</ul>")
    return "\n".join(out)


def board_to_html(board: dict) -> str:
    body = md_to_html(board_to_markdown(board))
    return f"""<!DOCTYPE html><html lang="{html.escape(board.get('language') or 'en')}"><head><meta charset="utf-8">
<title>{html.escape(board['name'])} – {_l(board)['title_suffix']}</title>
<style>
body{{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-width:820px;margin:40px auto;padding:0 24px;color:#1f2937;line-height:1.55}}
h1{{font-size:28px;border-bottom:2px solid #0f766e;padding-bottom:8px}} h2{{margin-top:36px;color:#0f766e;page-break-after:avoid}}
h3{{margin-top:24px;page-break-after:avoid}} em{{color:#6b7280;font-style:normal;font-size:14px}} a{{color:#0f766e}}
ul{{padding-left:22px}} table{{border-collapse:collapse;width:100%;font-size:13px;margin:8px 0}}
th,td{{border:1px solid #d1d5db;padding:4px 6px;text-align:left;vertical-align:top}} th{{background:#f3f4f6}} @media print{{body{{margin:0}} a{{color:inherit}}}}
</style></head><body>{body}</body></html>"""


def board_to_context(board: dict, activity: list, include_completed: bool = True) -> str:
    """Compact project context for AI assistants: structure, open work, decisions."""
    tagname = {t["id"]: t["name"] for t in board["tags"]}
    lines = [f"# Project context: {board['name']}", ""]
    if board.get("description"):
        lines += [board["description"], ""]
    if board.get("task_definition"):
        lines += ["## Task definition", "", board["task_definition"], ""]
    if board.get("requirements"):
        lines += ["## Requirements (F = fixed, D = desired)", ""]
        for r in board["requirements"]:
            extra = " | ".join(f"{k}={r[k]}" for k in ("value", "priority", "criticality", "stakeholder", "fulfillment") if r.get(k))
            lines.append(f"- {r['code']} [{'technical' if r['category'] == 'technical' else 'non-technical'}, "
                         f"{BINDING.get(r['binding'], r['binding'])}] {r['title']}" + (f" | {extra}" if extra else "")
                         + (f" | note: {r['note']}" if r.get("note") else ""))
        lines.append("")
    if board.get("context_notes"):
        lines += ["## Context notes", "", board["context_notes"], ""]
    lines += activity_sections(board, L["en"])
    lines += ["System structure (columns = subsystems, cards = elements):", ""]
    for col, cards, _ in _ordered(board):
        lines.append(f"## Subsystem: {col['name']}")
        for c in cards:
            if not include_completed and c["status"] == "completed" and c["kind"] == "element":
                continue
            tags = ", ".join(tagname[t] for t in c["tags"])
            open_items = [i["text"] for i in c["checklist"] if not i.get("done")]
            parts = [f"- [{c['kind']}] {c['title']} | status={c['status']} | priority={c['priority']} | progress={c['progress']}%"]
            if tags:
                parts.append(f"tags={tags}")
            if c["assignees"]:
                parts.append("responsible=" + ", ".join(c["assignees"]))
            if c["due_date"]:
                parts.append(f"due={c['due_date']}")
            lines.append(" | ".join(parts))
            for label, text in (("summary", c["summary"]), ("concept", c["concept"])):
                if text:
                    lines.append(f"  - {label}: {text}")
            if c["iterations"]:
                last = c["iterations"][-1]
                lines.append(f"  - latest iteration ({last.get('date', '')}): {last.get('text', '')}")
            if c["versions"]:
                v = c["versions"][-1]
                lines.append(f"  - released version {v.get('version', '')}: {v.get('text', '')}")
            if open_items:
                lines.append("  - open checklist items: " + "; ".join(open_items))
        lines.append("")
    if activity:
        lines += ["Recent changes:", ""]
        lines += [f"- {a['at']} {a['actor'] or 'someone'}: {a['action']} {a['detail']}" for a in activity]
    return "\n".join(lines).rstrip() + "\n"
