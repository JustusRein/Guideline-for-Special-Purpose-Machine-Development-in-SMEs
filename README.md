# Guideline for the Development of Special-Purpose Machines in SMEs

This repository contains the guideline for the development of special-purpose machines in small and medium-sized enterprises (SMEs),
the questionnaire used to evaluate it, and **System-Kanban**, an open-source reference implementation of its task-planning and
documentation method.

| Folder | Content |
| --- | --- |
| [`guideline/`](guideline) | Guideline, version 3, in English and German (PDF to read, Word to adapt) |
| [`questionnaire/`](questionnaire) | Questionnaire for the evaluation of version 3, in English and German |
| [`software/system-kanban/`](software/system-kanban) | System-Kanban web application (prototype, MIT License) |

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
[`software/system-kanban`](software/system-kanban) implements the full method, can be hosted inside a company network free of charge
(Docker), and can be integrated into other systems and AI tools through a REST API, webhooks, exports, and an MCP server. It was programmed by Claude (Anthropic)
as an exemplary implementation on behalf of the authors and has not yet been evaluated in an industrial project.

Start it in Docker with `python software/system-kanban/docker_up.py` (Windows: `docker-start.bat`). The script selects a free,
rarely used localhost port (from 28780 on), starts the container, and opens the browser. Without Docker, use `start.bat` / `start.sh`.
AI tools can be connected through the project context, a built-in assistant, and an MCP server; see the
[software README](software/system-kanban/README.md).

## Example: enclosure of a 3D printer test cell

The software contains a complete example of a System-Kanban for one system: the enclosure of an additive manufacturing
(3D printer) test cell with its subsystems, cards, task definition, and requirements list. It is created on the first start and is
also available as backups in English and German. Screenshots and a description are in
[`software/system-kanban/examples`](software/system-kanban/examples).

![System-Kanban of the example project](software/system-kanban/examples/example-system-view.png)

## Citation

If you use the guideline or System-Kanban, please cite the associated article (reference will be added after publication).

## License

MIT License – see [`LICENSE`](LICENSE).
