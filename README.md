# Guideline for the Development of Special-Purpose Machines in SMEs

This repository contains the guideline for the development of special-purpose machines in small and medium-sized enterprises (SMEs),
the questionnaire used to evaluate it, and **System-Kanban**, an open-source reference implementation of its task-planning and
documentation method.

| Folder | Content |
| --- | --- |
| [`guideline/`](guideline) | Guideline, version 3, in English and German (Word) |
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
(Docker), and can be integrated into other systems through a REST API, webhooks, and exports. It was programmed by Claude (Anthropic)
as an exemplary implementation on behalf of the authors and has not yet been evaluated in an industrial project.

```bash
cd software/system-kanban
docker compose up -d --build   # then open http://localhost:8000
```

## Citation

If you use the guideline or System-Kanban, please cite the associated article (reference will be added after publication).

## License

MIT License – see [`LICENSE`](LICENSE).
