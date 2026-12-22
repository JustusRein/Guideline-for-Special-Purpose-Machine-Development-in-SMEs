# Example project: enclosure of a 3D printer test cell

Complete backups of the example project from the guideline: the enclosure of an additive manufacturing (3D printer) test cell
with the subsystems *enclosure for the AM machine*, *enclosure for the electronics* and *enclosure door*, ten cards with CAD images,
task definition, requirements list and checklist, ideas and morphological box, function tree, assignment of the functions to the
subsystems, and interfaces. It thus shows all activities A to E of the guideline for one system.

| File | Language |
| --- | --- |
| `enclosure-am-test-cell_EN-backup.zip` | English |
| `gehaeuse-am-pruefstand_DE-backup.zip` | German |
| `involucro-celula-teste-ma_PT-backup.zip` | Portuguese (Brazil) |

Import: *⋯ → Import* in the web interface, or `POST /api/import/zip`. The same project is created automatically on the first
start and can be created at any time via *New board → Example*.

The example is taken from an exemplary development process at the authors' institute. It was not developed with the guideline
and only illustrates the structure of the System-Kanban. The ideas come from the documented iterations of the walls; the function
tree, the further solution variants in the morphological box, and the interfaces were added to illustrate activities A, C and D. The dates in the backups are fixed; a board created via *New board → Example*
uses dates relative to the current day.

## Activities A, C and D for this system

**A Ideas.** Creativity techniques of the guideline, the ideas for the walls with technique, function and status, and a
morphological box for three subfunctions.

![Ideas of the example](example-ideas.png)

**C Functions.** Function tree from the main function down to the subfunctions; each subfunction shows the subsystem it is
assigned to. “How?” adds a subfunction, “Why?” a more abstract function above.

![Function analysis of the example](example-functions.png)

**D Structure.** Overview of the subsystems with discipline, assigned functions and interfaces (mechanical, electrical). Every
subsystem is a column of the System-Kanban.

![System structure of the example](example-structure.png)

## What the System-Kanban looks like for this system

**System view.** Each column is a subsystem of the system structure: the overall system (*Enclosure for AM test cell*) and the
subsystems *Enclosure for AM machine*, *Enclosure for electronics* and *Enclosure door*. The first card of a column describes the
submodule; the other cards are its elements (frame, walls, motor unit, chain-link door module). Tags show the status.

![System view of the example](example-system-view.png)

**Card.** Every card documents its element from the concept through the iterations to the released version, with checklist,
files and links.

![Card "Walls for m-enclosure"](example-card.png)

**Task view.** The classic Kanban status view of the same cards (On hold, Not started, In progress, Testing, Waiting for approval,
Completed).

![Task view of the example](example-task-view.png)

**Project view.** Task definition, requirements list (non-technical A, B, C …; technical 1, 2, 3 …) and context notes.

![Project view of the example](example-project-view.png)

**Documentation.** Generated from the board: the submodules are the chapters, the cards the subchapters.

![Generated documentation of the example](example-documentation.png)
