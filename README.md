# Guideline for the Development of Special-Purpose Machines in SMEs

This repository contains the guideline for the development of special-purpose machines in small and medium-sized enterprises (SMEs)
and the **SME Development Guideline App**, an open-source project tool that implements the whole guideline,
including its task-planning and documentation method, the System-Kanban.

| Folder | Content |
| --- | --- |
| [`guideline/`](guideline) | Guideline, version 3, in English, German, and Portuguese (Brazil) (PDF to read, Word to adapt) |
| [`guideline/figures-pt-br/`](guideline/figures-pt-br) | Portuguese figures of the guideline as editable draw.io files and PNG |
| [`software/system-kanban/`](software/system-kanban) | Web application that implements the whole guideline with the System-Kanban (prototype, MIT License) |

## The guideline

The guideline translates established development approaches (VDI 2221, VDI/VDE 2206, Systems Engineering, requirements engineering,
and Kanban) into practical activities for small development teams:

* **A** Idea Generation
* **B** Task and Requirements
* **C** Function Analysis
* **D** System Structure
* **E** Task Planning and Documentation (System-Kanban)
* **F** Customizing the Guideline

Every activity is modular and can be replaced by methods that already exist in a company.

## System-Kanban

System-Kanban is a task board whose columns are the subsystems of the system structure. Tags carry the status, and every card documents
its element from concept through iterations to the released version. The web application in
[`software/system-kanban`](software/system-kanban) is a free prototype of a project management tool for small development teams. Besides
the System-Kanban (E), it implements all other activities of the guideline with its texts and templates: idea generation with the
creativity techniques and a morphological box (A), task definition, checklist and requirements list (B), function analysis (C),
system structure with function assignment and interfaces (D), and customization with company templates (F). The user interface,
the guideline texts, and the example are available in English, German, and Portuguese (Brazil). It can be hosted inside a company network free of charge
(Docker), and can be integrated into other systems and AI tools through a REST API, webhooks, exports, and an MCP server. It was programmed by Claude (Anthropic)
as an exemplary implementation on behalf of the authors and has not yet been evaluated in an industrial project.

Start it in Docker with `python software/system-kanban/docker_up.py` (Windows: `docker-start.bat`). The script selects a free,
rarely used localhost port (from 28780 on), starts the container, and opens the browser. Without Docker, use `start.bat` / `start.sh`.
AI tools can be connected through the project context, a built-in assistant, and an MCP server; see the
[software README](software/system-kanban/README.md).

## Example: enclosure of a 3D printer test cell

The software contains a complete example for one system: the enclosure of an additive manufacturing (3D printer) test cell with
ideas, requirements, function tree, system structure with interfaces, and the System-Kanban with its subsystems and cards. It is
created on the first start and is also available as backups in English, German, and Portuguese. Screenshots and a description are in
[`software/system-kanban/examples`](software/system-kanban/examples).

![System-Kanban of the example project](software/system-kanban/examples/example-system-view.png)

## Citation

If you use the guideline or the software, please cite the associated article (reference will be added after publication).

## License

MIT License – see [`LICENSE`](LICENSE).
