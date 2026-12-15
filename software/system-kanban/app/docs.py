"""Documentation exports.

The documentation follows the "linked text document" of the guideline:
the submodules (columns) are the main chapters, the cards are the sub-chapters,
and every card is documented as Concept → Iterations → Released version.
"""
import html
import re

STATUS = {"not_started": "Not started", "in_progress": "In progress", "completed": "Completed"}


def _ordered(board):
    tagname = {t["id"]: t["name"] for t in board["tags"]}
    rejected = {t["id"] for t in board["tags"] if t.get("key") == "rejected"}
    for col in board["columns"]:
        cards = [c for c in board["cards"] if c["column_id"] == col["id"]]
        cards.sort(key=lambda c: (c["kind"] not in ("overall", "submodule"), bool(set(c["tags"]) & rejected), c["position"]))
        yield col, cards, tagname


BINDING = {"fixed": "F", "desired": "D"}


def requirements_table(reqs) -> list:
    if not reqs:
        return []
    out = ["| No. | Requirement | F/D | Value | Priority | Criticality | Stakeholder | Note / fulfillment |",
           "| --- | --- | --- | --- | --- | --- | --- | --- |"]
    for r in reqs:
        note = " ".join(x for x in (r.get("note", ""), r.get("fulfillment", "")) if x)
        cells = [r["code"], r["title"], BINDING.get(r["binding"], r["binding"]), r["value"], r["priority"],
                 r["criticality"], r["stakeholder"], note]
        out.append("| " + " | ".join(str(c).replace("|", "/").replace("\n", " ") for c in cells) + " |")
    return out + ["", "F = fixed requirement, D = desired requirement (wish).", ""]


def board_to_markdown(board: dict) -> str:
    out = [f"# {board['name']}", ""]
    if board.get("description"):
        out += [board["description"], ""]
    if board.get("task_definition") or board.get("requirements"):
        out += ["## 0 Task and requirements", ""]
        if board.get("task_definition"):
            out += ["**Task definition**", "", board["task_definition"], ""]
        reqs = board.get("requirements", [])
        for cat, label in (("non_technical", "Non-technical requirements"), ("technical", "Technical requirements")):
            part = [r for r in reqs if r["category"] == cat]
            if part:
                out += [f"**{label}**", ""] + requirements_table(part)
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
            meta = [] if head else [f"Status: {STATUS.get(c['status'], c['status'])}", f"Priority: {c['priority']}"]
            if c["tags"] and not head:
                meta.append("Tags: " + ", ".join(tagname[t] for t in c["tags"]))
            if c["assignees"]:
                meta.append("Responsible: " + ", ".join(c["assignees"]))
            if c["due_date"]:
                meta.append(f"Due: {c['due_date']}")
            if meta:
                out += ["*" + " · ".join(meta) + "*", ""]
            if c["summary"]:
                out += [c["summary"], ""]
            if c["concept"]:
                out += ["**Concept**", "", c["concept"], ""]
            if c["iterations"]:
                out += ["**Iterations**", ""]
                for it in c["iterations"]:
                    who = f" ({it.get('author')})" if it.get("author") else ""
                    out.append(f"- {it.get('date', '')}{who}: {it.get('text', '')}")
                out.append("")
            for v in c["versions"]:
                out += [f"**Version {v.get('version', '')}**" + (f" ({v['date']})" if v.get("date") else ""), "", v.get("text", ""), ""]
            if c["checklist"]:
                out += [f"- [{'x' if i.get('done') else ' '}] {i.get('text', '')}" for i in c["checklist"]] + [""]
            if c["attachments"] or c["links"] or c["doc_link"]:
                refs = [f"- Attachment: {a['filename']}" for a in c["attachments"]]
                refs += [f"- [{l.get('label') or l.get('url')}]({l.get('url')})" for l in c["links"]]
                if c["doc_link"]:
                    refs.append(f"- [Documentation]({c['doc_link']})")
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
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title>{html.escape(board['name'])} – Documentation</title>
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
