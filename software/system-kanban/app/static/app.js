/* System-Kanban – browser client. Plain JavaScript, no build step. */
(() => {
'use strict';

// ------------------------------------------------------------------ i18n
const I18N = {
  en: {
    viewSystem: 'System view', viewTasks: 'Task view', viewDocs: 'Documentation', search: 'Search cards',
    allPeople: 'All people', hideRejected: 'Hide rejected', clearFilters: 'Clear filters',
    welcomeTitle: 'Plan tasks along the system structure', welcomeLead: 'System-Kanban combines the system structure of a machine with task planning and documentation. Columns are the subsystems, tags show the status, and every card documents its element from concept to released version.',
    newBoard: 'New board', newBoardSub: 'Start from the guideline template and enter the subsystems of your system structure.',
    exampleBoard: 'Example board', exampleBoardSub: 'Explore a filled example: enclosure for an additive manufacturing test cell.',
    importBoard: 'Import', importBoardSub: 'Load a board from a JSON export or ZIP backup (e.g. the example in examples/).',
    yourBoards: 'Your boards', cards: 'cards', columns: 'columns',
    ex1t: 'Columns = subsystems', ex1: 'Derived from the system structure. The leftmost column is the overall system.',
    ex2t: 'Tags = status', ex2: 'Filter by “Task” for the classic Kanban view, or use the task view.',
    ex3t: 'Cards = documentation', ex3: 'Concept → iterations → Version 1.0, with checklist, files, and links.',
    overallSystem: 'Overall system', submodule: 'Submodule', element: 'Element',
    addCard: '+ Add element', addColumn: '+ Add subsystem', addColumnSub: 'New column with a submodule card',
    notStarted: 'Not started', inProgress: 'In progress', completed: 'Completed',
    low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent',
    title: 'Title', subsystem: 'Subsystem', kind: 'Card type', status: 'Status', priority: 'Priority', progress: 'Progress',
    start: 'Start', due: 'Due', assignees: 'Responsible', assigneesHint: 'Names, separated by commas', summary: 'Short description',
    docLink: 'Link to documentation chapter', tags: 'Tags',
    concept: 'Concept', conceptHint: 'General idea of the element', iterations: 'Iterations', iterationsHint: 'Update at the end of each working day',
    addIteration: 'Add entry', iterationPh: 'What did you try or decide, and why?',
    finalVersion: 'Released version', finalVersionHint: 'Ordered or manufactured for the final machine', addVersion: 'Add version',
    checklist: 'Checklist', addItem: 'Add', itemPh: 'New checklist item', attachments: 'Files and links', drop: 'Drop files here or click to upload',
    linkLabel: 'Label', linkUrl: 'https://…', addLink: 'Add link', activity: 'History', saved: 'Saved', saving: 'Saving…',
    deleteCard: 'Delete card', confirmDeleteCard: 'Delete this card and its files? This cannot be undone.',
    boardName: 'Board name', boardNamePh: 'e.g. Bottle cap assembly station', description: 'Description', template: 'Template',
    tplGuideline: 'Guideline template', tplGuidelineSub: 'Overall-system column, a column with submodule card per subsystem, recommended tags.',
    tplEmpty: 'Empty board', tplEmptySub: 'Only the overall-system column and the recommended tags.',
    subsystems: 'Subsystems from your system structure', subsystemsHint: 'One per line, e.g. Feeder, Gripper, Screwing unit',
    language: 'Language of template texts and tags', create: 'Create', cancel: 'Cancel', save: 'Save', close: 'Close', del: 'Delete',
    columnName: 'Subsystem name', renameColumn: 'Rename', deleteColumn: 'Delete subsystem', confirmDeleteColumn: 'Delete this subsystem with all its cards?',
    moveLeft: 'Move left', moveRight: 'Move right',
    exportMd: 'Documentation (Markdown)', exportHtml: 'Documentation (print / PDF)', exportCsv: 'Table (CSV, Excel)', exportJson: 'Backup (JSON)',
    manageTags: 'Manage tags', integration: 'Integration & API', boardSettings: 'Board settings', newBoardMenu: 'New board…', importMenu: 'Import board…',
    deleteBoard: 'Delete board', confirmDeleteBoard: 'Delete the whole board with all cards and files? This cannot be undone.',
    yourName: 'Your name', yourNameLead: 'Shown in the history and in iteration entries. Stored only in this browser.',
    tagsLead: 'Tags assign cards to groups. The defaults follow the guideline.', newTag: 'New tag',
    apiLead: 'The tool can be integrated into other systems through its REST API, webhooks, and exports.',
    apiDocs: 'Interactive API documentation', aiContext: 'Project context for AI assistants (Markdown)', webhooks: 'Webhooks',
    webhookLead: 'Each change (card created, updated, moved, …) is sent as JSON via POST.', addWebhook: 'Add webhook', secretPh: 'Secret (optional, HMAC-SHA256)',
    docLinkBoard: 'Link to the linked text document', print: 'Print / PDF', download: 'Download Markdown',
    taskViewHint: 'Classic Kanban view: cards with the tag “Task”, grouped by status.', noTasks: 'No cards with the tag “Task” yet.',
    allCardsHint: 'Classic Kanban view of all cards, grouped by status.', showAllCards: 'Show all cards', onHoldCol: 'On hold', testingCol: 'Testing', approvalCol: 'Waiting for approval',
    overdue: 'overdue', noBoard: 'No board selected', filesTooLarge: 'Upload failed', importDone: 'Board imported', created: 'Board created',
    in: 'in', shown: 'shown', of: 'of', open: 'Open', widen: 'Wide view',
    viewProject: 'Project', viewAI: 'AI',
    taskDef: 'Task definition', taskDefHint: 'Goal of the project (guideline activity B). Everyone works toward this goal.',
    taskDefPh: 'What is to be developed, for whom, and why?',
    reqs: 'Requirements', reqsHint: 'Non-technical requirements are numbered A, B, C …, technical requirements 1, 2, 3 … (guideline B.2).',
    nonTech: 'Non-technical requirements', tech: 'Technical requirements', addReq: '+ Add requirement',
    reqNo: 'No.', reqTitle: 'Requirement', reqFD: 'F/D', reqValue: 'Value', reqPrio: 'Priority', reqCrit: 'Criticality', reqStake: 'Stakeholder', reqNote: 'Note / fulfillment',
    fixed: 'F – fixed', desired: 'D – desired', notes: 'Context notes', notesHint: 'Boundary conditions, decisions, contacts – everything an assistant or a new colleague should know.',
    aiTitle: 'Continue working with AI', aiLead: 'The project context combines task definition, requirements, system structure, open work and recent changes. AI tools can read it and continue working on the board.',
    ctxTitle: 'Project context', copy: 'Copy', copied: 'Copied to clipboard', openNew: 'Open as text',
    assistant: 'Project assistant', assistantOff: 'No language model is configured. Set SK_LLM_BASE_URL and SK_LLM_MODEL (e.g. a local Ollama server) to enable the assistant.',
    askPh: 'Ask about the project, e.g. “What is open in the subsystem Door?”', ask: 'Ask', thinking: 'Thinking…',
    mcpTitle: 'Connect AI tools (MCP)', mcpLead: 'AI tools that support the Model Context Protocol (e.g. Claude Desktop, Claude Code) can read the project context and create cards, document iterations and add requirements. All changes appear in the history as “AI assistant (MCP)”.',
    mcpTools: 'Available tools', backupZip: 'Complete backup (ZIP with files)', storage: 'Storage', storageLead: 'Database and files are stored on the server in:',
    importLead2: 'JSON export or complete backup (ZIP).', exampleHint: 'Example',
  },
  de: {
    viewSystem: 'Systemansicht', viewTasks: 'Aufgabenansicht', viewDocs: 'Dokumentation', search: 'Karten suchen',
    allPeople: 'Alle Personen', hideRejected: 'Verworfene ausblenden', clearFilters: 'Filter zurücksetzen',
    welcomeTitle: 'Aufgaben entlang der Systemstruktur planen', welcomeLead: 'System-Kanban verbindet die Systemstruktur einer Maschine mit Aufgabenplanung und Dokumentation. Spalten sind die Subsysteme, Tags zeigen den Status, und jede Karte dokumentiert ihr Element vom Konzept bis zur freigegebenen Version.',
    newBoard: 'Neues Board', newBoardSub: 'Mit der Vorlage aus dem Leitfaden starten und die Subsysteme der Systemstruktur eintragen.',
    exampleBoard: 'Beispiel-Board', exampleBoardSub: 'Ein ausgefülltes Beispiel ansehen: Gehäuse einer Prüfzelle für additive Fertigung.',
    importBoard: 'Importieren', importBoardSub: 'Ein Board aus einem JSON-Export oder einer ZIP-Sicherung laden (z. B. das Beispiel in examples/).',
    yourBoards: 'Ihre Boards', cards: 'Karten', columns: 'Spalten',
    ex1t: 'Spalten = Subsysteme', ex1: 'Abgeleitet aus der Systemstruktur. Ganz links steht das Gesamtsystem.',
    ex2t: 'Tags = Status', ex2: 'Nach „Task“ filtern ergibt die klassische Kanban-Ansicht – oder die Aufgabenansicht nutzen.',
    ex3t: 'Karten = Dokumentation', ex3: 'Konzept → Iterationen → Version 1.0, mit Checkliste, Dateien und Links.',
    overallSystem: 'Gesamtsystem', submodule: 'Submodul', element: 'Element',
    addCard: '+ Element hinzufügen', addColumn: '+ Subsystem hinzufügen', addColumnSub: 'Neue Spalte mit Submodulkarte',
    notStarted: 'Nicht begonnen', inProgress: 'In Bearbeitung', completed: 'Abgeschlossen',
    low: 'Niedrig', medium: 'Mittel', high: 'Hoch', urgent: 'Dringend',
    title: 'Titel', subsystem: 'Subsystem', kind: 'Kartentyp', status: 'Status', priority: 'Priorität', progress: 'Fortschritt',
    start: 'Start', due: 'Fällig', assignees: 'Verantwortlich', assigneesHint: 'Namen, durch Komma getrennt', summary: 'Kurzbeschreibung',
    docLink: 'Link zum Kapitel der Dokumentation', tags: 'Tags',
    concept: 'Konzept', conceptHint: 'Grobe Idee des Elements', iterations: 'Iterationen', iterationsHint: 'Am Ende jedes Arbeitstages aktualisieren',
    addIteration: 'Eintrag hinzufügen', iterationPh: 'Was wurde versucht oder entschieden, und warum?',
    finalVersion: 'Freigegebene Version', finalVersionHint: 'Wird für die fertige Anlage bestellt oder gefertigt', addVersion: 'Version hinzufügen',
    checklist: 'Checkliste', addItem: 'Hinzufügen', itemPh: 'Neuer Checklistenpunkt', attachments: 'Dateien und Links', drop: 'Dateien hier ablegen oder klicken',
    linkLabel: 'Bezeichnung', linkUrl: 'https://…', addLink: 'Link hinzufügen', activity: 'Verlauf', saved: 'Gespeichert', saving: 'Speichert…',
    deleteCard: 'Karte löschen', confirmDeleteCard: 'Diese Karte samt Dateien löschen? Das kann nicht rückgängig gemacht werden.',
    boardName: 'Name des Boards', boardNamePh: 'z. B. Station Flaschendeckelmontage', description: 'Beschreibung', template: 'Vorlage',
    tplGuideline: 'Vorlage aus dem Leitfaden', tplGuidelineSub: 'Spalte Gesamtsystem, je Subsystem eine Spalte mit Submodulkarte, empfohlene Tags.',
    tplEmpty: 'Leeres Board', tplEmptySub: 'Nur die Spalte Gesamtsystem und die empfohlenen Tags.',
    subsystems: 'Subsysteme aus der Systemstruktur', subsystemsHint: 'Eines pro Zeile, z. B. Zuführung, Greifer, Schraubeinheit',
    language: 'Sprache der Vorlagentexte und Tags', create: 'Anlegen', cancel: 'Abbrechen', save: 'Speichern', close: 'Schließen', del: 'Löschen',
    columnName: 'Name des Subsystems', renameColumn: 'Umbenennen', deleteColumn: 'Subsystem löschen', confirmDeleteColumn: 'Dieses Subsystem mit allen Karten löschen?',
    moveLeft: 'Nach links', moveRight: 'Nach rechts',
    exportMd: 'Dokumentation (Markdown)', exportHtml: 'Dokumentation (Drucken / PDF)', exportCsv: 'Tabelle (CSV, Excel)', exportJson: 'Sicherung (JSON)',
    manageTags: 'Tags verwalten', integration: 'Integration & API', boardSettings: 'Board-Einstellungen', newBoardMenu: 'Neues Board…', importMenu: 'Board importieren…',
    deleteBoard: 'Board löschen', confirmDeleteBoard: 'Das ganze Board mit allen Karten und Dateien löschen? Das kann nicht rückgängig gemacht werden.',
    yourName: 'Ihr Name', yourNameLead: 'Erscheint im Verlauf und in Iterationseinträgen. Wird nur in diesem Browser gespeichert.',
    tagsLead: 'Tags ordnen Karten Gruppen zu. Die Vorgaben folgen dem Leitfaden.', newTag: 'Neues Tag',
    apiLead: 'Das Werkzeug lässt sich über REST-API, Webhooks und Exporte in andere Systeme einbinden.',
    apiDocs: 'Interaktive API-Dokumentation', aiContext: 'Projektkontext für KI-Assistenten (Markdown)', webhooks: 'Webhooks',
    webhookLead: 'Jede Änderung (Karte angelegt, geändert, verschoben, …) wird als JSON per POST gesendet.', addWebhook: 'Webhook hinzufügen', secretPh: 'Secret (optional, HMAC-SHA256)',
    docLinkBoard: 'Link zum verlinkten Textdokument', print: 'Drucken / PDF', download: 'Markdown herunterladen',
    taskViewHint: 'Klassische Kanban-Ansicht: Karten mit dem Tag „Task“, gruppiert nach Status.', noTasks: 'Noch keine Karten mit dem Tag „Task“.',
    allCardsHint: 'Klassische Kanban-Ansicht aller Karten, gruppiert nach Status.', showAllCards: 'Alle Karten zeigen', onHoldCol: 'Zurückgestellt', testingCol: 'Testen', approvalCol: 'Warte auf Freigabe',
    overdue: 'überfällig', noBoard: 'Kein Board gewählt', filesTooLarge: 'Hochladen fehlgeschlagen', importDone: 'Board importiert', created: 'Board angelegt',
    in: 'in', shown: 'angezeigt', of: 'von', open: 'Öffnen', widen: 'Breite Ansicht',
    viewProject: 'Projekt', viewAI: 'KI',
    taskDef: 'Aufgabenstellung', taskDefHint: 'Ziel des Projekts (Leitfaden-Aktivität B). Alle arbeiten auf dieses Ziel hin.',
    taskDefPh: 'Was soll für wen und warum entwickelt werden?',
    reqs: 'Anforderungen', reqsHint: 'Nichttechnische Anforderungen werden mit A, B, C …, technische mit 1, 2, 3 … nummeriert (Leitfaden B.2).',
    nonTech: 'Nichttechnische Anforderungen', tech: 'Technische Anforderungen', addReq: '+ Anforderung hinzufügen',
    reqNo: 'Nr.', reqTitle: 'Anforderung', reqFD: 'F/W', reqValue: 'Wert', reqPrio: 'Priorität', reqCrit: 'Kritikalität', reqStake: 'Stakeholder', reqNote: 'Anmerkung / Erfüllung',
    fixed: 'F – Festforderung', desired: 'W – Wunsch', notes: 'Kontextnotizen', notesHint: 'Randbedingungen, Entscheidungen, Ansprechpartner – alles, was ein Assistent oder neue Kollegen wissen sollten.',
    aiTitle: 'Mit KI weiterarbeiten', aiLead: 'Der Projektkontext fasst Aufgabenstellung, Anforderungen, Systemstruktur, offene Arbeit und letzte Änderungen zusammen. KI-Werkzeuge können ihn lesen und am Board weiterarbeiten.',
    ctxTitle: 'Projektkontext', copy: 'Kopieren', copied: 'In die Zwischenablage kopiert', openNew: 'Als Text öffnen',
    assistant: 'Projektassistent', assistantOff: 'Kein Sprachmodell konfiguriert. SK_LLM_BASE_URL und SK_LLM_MODEL setzen (z. B. ein lokaler Ollama-Server), um den Assistenten zu aktivieren.',
    askPh: 'Frage zum Projekt, z. B. „Was ist im Subsystem Tür noch offen?“', ask: 'Fragen', thinking: 'Denkt nach…',
    mcpTitle: 'KI-Werkzeuge verbinden (MCP)', mcpLead: 'KI-Werkzeuge mit Model Context Protocol (z. B. Claude Desktop, Claude Code) können den Projektkontext lesen und Karten anlegen, Iterationen dokumentieren und Anforderungen ergänzen. Alle Änderungen erscheinen im Verlauf als „AI assistant (MCP)“.',
    mcpTools: 'Verfügbare Werkzeuge', backupZip: 'Vollständige Sicherung (ZIP mit Dateien)', storage: 'Speicher', storageLead: 'Datenbank und Dateien liegen auf dem Server in:',
    importLead2: 'JSON-Export oder vollständige Sicherung (ZIP).', exampleHint: 'Beispiel',
  },
  pt: {
    viewSystem: 'Visão do sistema', viewTasks: 'Visão de tarefas', viewDocs: 'Documentação', search: 'Buscar cartões',
    allPeople: 'Todas as pessoas', hideRejected: 'Ocultar descartados', clearFilters: 'Limpar filtros',
    welcomeTitle: 'Planejar tarefas ao longo da estrutura do sistema', welcomeLead: 'O System-Kanban combina a estrutura do sistema de uma máquina com o planejamento de tarefas e a documentação. As colunas são os subsistemas, as tags mostram o status e cada cartão documenta seu elemento do conceito até a versão liberada.',
    newBoard: 'Novo quadro', newBoardSub: 'Comece com o modelo do guia e informe os subsistemas da estrutura do sistema.',
    exampleBoard: 'Quadro de exemplo', exampleBoardSub: 'Explore um exemplo preenchido: invólucro de uma célula de teste de manufatura aditiva.',
    importBoard: 'Importar', importBoardSub: 'Carregue um quadro a partir de uma exportação JSON ou de um backup ZIP (por exemplo, o exemplo em examples/).',
    yourBoards: 'Seus quadros', cards: 'cartões', columns: 'colunas',
    ex1t: 'Colunas = subsistemas', ex1: 'Derivadas da estrutura do sistema. A coluna mais à esquerda é o sistema completo.',
    ex2t: 'Tags = status', ex2: 'Filtre por “Tarefa” para a visão Kanban clássica ou use a visão de tarefas.',
    ex3t: 'Cartões = documentação', ex3: 'Conceito → iterações → Versão 1.0, com lista de verificação, arquivos e links.',
    overallSystem: 'Sistema completo', submodule: 'Submódulo', element: 'Elemento',
    addCard: '+ Adicionar elemento', addColumn: '+ Adicionar subsistema', addColumnSub: 'Nova coluna com cartão de submódulo',
    notStarted: 'Não iniciado', inProgress: 'Em andamento', completed: 'Concluído',
    low: 'Baixa', medium: 'Média', high: 'Alta', urgent: 'Urgente',
    title: 'Título', subsystem: 'Subsistema', kind: 'Tipo de cartão', status: 'Status', priority: 'Prioridade', progress: 'Progresso',
    start: 'Início', due: 'Prazo', assignees: 'Responsáveis', assigneesHint: 'Nomes separados por vírgula', summary: 'Descrição curta',
    docLink: 'Link para o capítulo da documentação', tags: 'Tags',
    concept: 'Conceito', conceptHint: 'Ideia geral do elemento', iterations: 'Iterações', iterationsHint: 'Atualize ao final de cada dia de trabalho',
    addIteration: 'Adicionar registro', iterationPh: 'O que foi tentado ou decidido, e por quê?',
    finalVersion: 'Versão liberada', finalVersionHint: 'Comprada ou fabricada para a máquina final', addVersion: 'Adicionar versão',
    checklist: 'Lista de verificação', addItem: 'Adicionar', itemPh: 'Novo item', attachments: 'Arquivos e links', drop: 'Solte arquivos aqui ou clique para enviar',
    linkLabel: 'Rótulo', linkUrl: 'https://…', addLink: 'Adicionar link', activity: 'Histórico', saved: 'Salvo', saving: 'Salvando…',
    deleteCard: 'Excluir cartão', confirmDeleteCard: 'Excluir este cartão e seus arquivos? Isso não pode ser desfeito.',
    boardName: 'Nome do quadro', boardNamePh: 'por exemplo, Estação de montagem de tampas', description: 'Descrição', template: 'Modelo',
    tplGuideline: 'Modelo do guia', tplGuidelineSub: 'Coluna do sistema completo, uma coluna com cartão de submódulo por subsistema, tags recomendadas.',
    tplEmpty: 'Quadro vazio', tplEmptySub: 'Apenas a coluna do sistema completo e as tags recomendadas.',
    subsystems: 'Subsistemas da estrutura do sistema', subsystemsHint: 'Um por linha, por exemplo Alimentador, Garra, Unidade de aparafusamento',
    language: 'Idioma dos textos do modelo e das tags', create: 'Criar', cancel: 'Cancelar', save: 'Salvar', close: 'Fechar', del: 'Excluir',
    columnName: 'Nome do subsistema', renameColumn: 'Renomear', deleteColumn: 'Excluir subsistema', confirmDeleteColumn: 'Excluir este subsistema com todos os seus cartões?',
    moveLeft: 'Mover para a esquerda', moveRight: 'Mover para a direita',
    exportMd: 'Documentação (Markdown)', exportHtml: 'Documentação (imprimir / PDF)', exportCsv: 'Tabela (CSV, Excel)', exportJson: 'Backup (JSON)',
    manageTags: 'Gerenciar tags', integration: 'Integração e API', boardSettings: 'Configurações do quadro', newBoardMenu: 'Novo quadro…', importMenu: 'Importar quadro…',
    deleteBoard: 'Excluir quadro', confirmDeleteBoard: 'Excluir o quadro inteiro com todos os cartões e arquivos? Isso não pode ser desfeito.',
    yourName: 'Seu nome', yourNameLead: 'Aparece no histórico e nos registros de iteração. Armazenado apenas neste navegador.',
    tagsLead: 'As tags atribuem cartões a grupos. Os padrões seguem o guia.', newTag: 'Nova tag',
    apiLead: 'A ferramenta pode ser integrada a outros sistemas por meio da API REST, de webhooks e de exportações.',
    apiDocs: 'Documentação interativa da API', aiContext: 'Contexto do projeto para assistentes de IA (Markdown)', webhooks: 'Webhooks',
    webhookLead: 'Cada alteração (cartão criado, alterado, movido, …) é enviada como JSON via POST.', addWebhook: 'Adicionar webhook', secretPh: 'Segredo (opcional, HMAC-SHA256)',
    docLinkBoard: 'Link para o documento de texto vinculado', print: 'Imprimir / PDF', download: 'Baixar Markdown',
    taskViewHint: 'Visão Kanban clássica: cartões com a tag “Tarefa”, agrupados por status.', noTasks: 'Ainda não há cartões com a tag “Tarefa”.',
    allCardsHint: 'Visão Kanban clássica de todos os cartões, agrupados por status.', showAllCards: 'Mostrar todos os cartões', onHoldCol: 'Em espera', testingCol: 'Em teste', approvalCol: 'Aguardando aprovação',
    overdue: 'atrasado', noBoard: 'Nenhum quadro selecionado', filesTooLarge: 'Falha no envio', importDone: 'Quadro importado', created: 'Quadro criado',
    in: 'em', shown: 'exibidos', of: 'de', open: 'Abrir', widen: 'Visão ampla',
    viewProject: 'Projeto', viewAI: 'IA',
    taskDef: 'Definição da tarefa', taskDefHint: 'Objetivo do projeto (atividade B do guia). Todos trabalham em direção a esse objetivo.',
    taskDefPh: 'O que deve ser desenvolvido, para quem e por quê?',
    reqs: 'Requisitos', reqsHint: 'Requisitos não técnicos são numerados A, B, C …, requisitos técnicos 1, 2, 3 … (guia B.2).',
    nonTech: 'Requisitos não técnicos', tech: 'Requisitos técnicos', addReq: '+ Adicionar requisito',
    reqNo: 'Nº', reqTitle: 'Requisito', reqFD: 'F/D', reqValue: 'Valor', reqPrio: 'Prioridade', reqCrit: 'Criticidade', reqStake: 'Stakeholder', reqNote: 'Observação / atendimento',
    fixed: 'F – fixo', desired: 'D – desejável', notes: 'Notas de contexto', notesHint: 'Condições de contorno, decisões, contatos – tudo o que um assistente ou um novo colega deve saber.',
    aiTitle: 'Continuar trabalhando com IA', aiLead: 'O contexto do projeto reúne definição da tarefa, requisitos, funções, estrutura do sistema, trabalho em aberto e alterações recentes. Ferramentas de IA podem lê-lo e continuar trabalhando no quadro.',
    ctxTitle: 'Contexto do projeto', copy: 'Copiar', copied: 'Copiado para a área de transferência', openNew: 'Abrir como texto',
    assistant: 'Assistente do projeto', assistantOff: 'Nenhum modelo de linguagem configurado. Defina SK_LLM_BASE_URL e SK_LLM_MODEL (por exemplo, um servidor Ollama local) para ativar o assistente.',
    askPh: 'Pergunte sobre o projeto, por exemplo “O que está em aberto no subsistema Porta?”', ask: 'Perguntar', thinking: 'Pensando…',
    mcpTitle: 'Conectar ferramentas de IA (MCP)', mcpLead: 'Ferramentas de IA compatíveis com o Model Context Protocol (por exemplo, Claude Desktop, Claude Code) podem ler o contexto do projeto e criar cartões, documentar iterações e adicionar requisitos. Todas as alterações aparecem no histórico como “AI assistant (MCP)”.',
    mcpTools: 'Ferramentas disponíveis', backupZip: 'Backup completo (ZIP com arquivos)', storage: 'Armazenamento', storageLead: 'Banco de dados e arquivos ficam no servidor em:',
    importLead2: 'Exportação JSON ou backup completo (ZIP).', exampleHint: 'Exemplo',
  },
};
// ------------------------------------------------------------------ i18n: guideline activities A–F (added with version 3 of the guideline)
const I18N_ACT = {
  en: {
    appName: 'SME Development Guideline App', appSub: 'with System-Kanban', versionWord: 'Version',
    viewGuide: 'Guide', viewIdeas: 'A Ideas', viewProject: 'B Requirements', viewFunctions: 'C Functions', viewStructure: 'D Structure',
    viewSystem: 'E System-Kanban', viewCustom: 'F Customize',
    welcomeTitle: 'Develop special-purpose machines with the guideline',
    welcomeLead: 'This tool implements the guideline for the development of special-purpose machines in SMEs: idea generation (A), task and requirements (B), function analysis (C), system structure (D), and task planning and documentation with the System-Kanban (E), adaptable to your company (F). Columns are the subsystems, tags show the status, and every card documents its element from concept to released version.',
    guideTitle: 'Guideline for the development of special-purpose machines', guideLead: 'Summaries of all chapters of the guideline. Open an activity to work on it in this tool.',
    openActivity: 'Open activity', readGuideline: 'Complete guideline (PDF)', wordFiles: 'Word files to adapt the guideline are in the repository (folder guideline/).',
    phase: 'Phase', guideHelp: 'Guideline', showHelp: 'Show guideline', hideHelp: 'Hide guideline', processModel: 'Process model',
    techCatalog: 'Creativity techniques', allPurposes: 'All', group: 'Group size', time: 'Time required', result: 'Result',
    strengths: 'Strengths', weaknesses: 'Weaknesses', category: 'Category', howTo: 'How to apply',
    ideasTitle: 'Ideas', ideasHint: 'Collect ideas and solution principles, note the technique and the function they address, and mark them as selected or rejected. Selected ideas can be turned into cards of the System-Kanban.',
    addIdea: '+ Add idea', ideaPh: 'New idea', technique: 'Technique', ideaStatus: 'Status', statusOpen: 'open', statusSelected: 'selected', statusRejected: 'rejected',
    forFunction: 'Function', toCard: '→ Card', toCardDone: 'Card created', chooseSubsystem: 'Subsystem for the new card',
    morphTitle: 'Morphological box', morphHint: 'Rows are subfunctions from the function analysis, cells are alternative partial solutions. Click a cell to choose it; the chosen cells form the overall solution.',
    addRow: '+ Add function row', addOption: '+', optionPh: 'Partial solution', chooseFunction: 'Choose a function',
    reqChecklist: 'Checklist for identifying requirements', reqChecklistHint: 'Go through the main headings and tick what you have considered. The checklist gives suggestions; you do not need to use all of it (guideline B.1).',
    loadTypical: 'Load typical requirements', loadTypicalHint: 'Adds the sample list from the appendix of the guideline as a starting point (guideline F.2).', typicalLoaded: 'Typical requirements added',
    funcTitle: 'Function analysis', funcHint: 'Start with the main function. Ask “How?” to add subfunctions and “Why?” to add a more abstract function above. Use active verbs (e.g. “separate caps”).',
    addMain: '+ Main function', how: 'How?', howTitle: 'How is this function achieved? Add a subfunction', why: 'Why?', whyTitle: 'Why is this function needed? Add a more abstract function above',
    mainFn: 'Main function', subFn: 'Subfunction', fnPh: 'Verb + object', notePh: 'Note', assignedTo: 'Subsystem', unassigned: 'not assigned',
    confirmDeleteFn: 'Delete this function and its subfunctions?', noFunctions: 'No functions yet. Start with the main function of the system.',
    structTitle: 'System structure', structHint: 'Divide the system into subsystems (modules) and assign the subfunctions to them. Every subsystem is a column of the System-Kanban.',
    discipline: 'Discipline', disciplinePh: 'e.g. mechanics, electronics, software', assignedFns: 'Functions', assignFn: '+ Assign function',
    modulesLbl: 'Elements (cards)', unassignedFns: 'Functions not yet assigned to a subsystem', allAssigned: 'All subfunctions are assigned to a subsystem.',
    interfaces: 'Interfaces', ifHint: 'Coordinate the interfaces between the subsystems (mechanical, electrical, data). Consider positioning, tolerances, centering elements, and stops.',
    addIf: '+ Add interface', ifType: 'Type', ifMech: 'mechanical', ifElec: 'electrical', ifData: 'data / signal', ifOther: 'other', ifDesc: 'Description',
    diagram: 'Overview', openKanban: 'Open System-Kanban',
    customTitle: 'Customize the guideline for your company', customLead: 'The guideline is a working document. Hide activities that your company covers with its own methods, choose the form of task allocation, and save boards as company templates.',
    activitiesShown: 'Activities shown in this board', allocation: 'Task allocation', kanbanOpt: 'Kanban: tasks are taken individually', scrumbanOpt: 'Scrumban: tasks are assigned at the beginning of each sprint',
    sprintWeeks: 'Sprint length (weeks)', wipLimit: 'WIP limit for cards in progress (0 = no limit)',
    companyTpl: 'Company templates', companyTplLead: 'Save a board as template, e.g. a typical structure and set of requirements from earlier projects. New boards can then start from it.',
    saveTpl: 'Save as company template', tplName: 'Template name', inclCards: 'Include element cards', tplSaved: 'Template saved', noTpl: 'No company templates yet.',
    boardLang: 'Language of the board (documentation)', guidelineFiles: 'Guideline', wipOver: 'WIP limit exceeded', sprintInfo: 'Scrumban: sprints of {n} weeks. Assign the tasks at the beginning of each sprint.',
    companyTemplate: 'Company template', exampleName: 'Enclosure for AM test cell',
  },
  de: {
    appName: 'Leitfaden-App für KMU', appSub: 'mit System-Kanban', versionWord: 'Version', viewGuide: 'Leitfaden', viewIdeas: 'A Ideen', viewProject: 'B Anforderungen', viewFunctions: 'C Funktionen', viewStructure: 'D Struktur',
    viewSystem: 'E System-Kanban', viewCustom: 'F Anpassen',
    welcomeTitle: 'Sondermaschinen mit dem Leitfaden entwickeln',
    welcomeLead: 'Dieses Werkzeug setzt den Leitfaden für die Entwicklung von Sondermaschinen in KMU um: Ideenfindung (A), Aufgabe und Anforderungen (B), Funktionsanalyse (C), Systemstruktur (D) sowie Aufgabenplanung und Dokumentation mit dem System-Kanban (E), anpassbar an das eigene Unternehmen (F). Spalten sind die Subsysteme, Tags zeigen den Status, und jede Karte dokumentiert ihr Element vom Konzept bis zur freigegebenen Version.',
    guideTitle: 'Leitfaden für die Entwicklung von Sondermaschinen', guideLead: 'Zusammenfassungen aller Kapitel des Leitfadens. Eine Aktivität öffnen, um sie in diesem Werkzeug zu bearbeiten.',
    openActivity: 'Aktivität öffnen', readGuideline: 'Vollständiger Leitfaden (PDF)', wordFiles: 'Word-Dateien zum Anpassen des Leitfadens liegen im Repository (Ordner guideline/).',
    phase: 'Phase', guideHelp: 'Leitfaden', showHelp: 'Leitfaden anzeigen', hideHelp: 'Leitfaden ausblenden', processModel: 'Prozessmodell',
    techCatalog: 'Kreativitätstechniken', allPurposes: 'Alle', group: 'Gruppengröße', time: 'Zeitbedarf', result: 'Ergebnis',
    strengths: 'Stärken', weaknesses: 'Schwächen', category: 'Kategorie', howTo: 'Anwendung',
    ideasTitle: 'Ideen', ideasHint: 'Ideen und Lösungsprinzipien sammeln, Technik und betroffene Funktion notieren und als ausgewählt oder verworfen markieren. Ausgewählte Ideen können zu Karten des System-Kanban werden.',
    addIdea: '+ Idee hinzufügen', ideaPh: 'Neue Idee', technique: 'Technik', ideaStatus: 'Status', statusOpen: 'offen', statusSelected: 'ausgewählt', statusRejected: 'verworfen',
    forFunction: 'Funktion', toCard: '→ Karte', toCardDone: 'Karte angelegt', chooseSubsystem: 'Subsystem für die neue Karte',
    morphTitle: 'Morphologischer Kasten', morphHint: 'Zeilen sind Teilfunktionen aus der Funktionsanalyse, Zellen alternative Teillösungen. Eine Zelle anklicken, um sie zu wählen; die gewählten Zellen bilden die Gesamtlösung.',
    addRow: '+ Funktionszeile hinzufügen', addOption: '+', optionPh: 'Teillösung', chooseFunction: 'Funktion wählen',
    reqChecklist: 'Checkliste zum Ermitteln von Anforderungen', reqChecklistHint: 'Die Hauptmerkmale durchgehen und abhaken, was berücksichtigt wurde. Die Checkliste gibt Anregungen; sie muss nicht vollständig genutzt werden (Leitfaden B.1).',
    loadTypical: 'Typische Anforderungen laden', loadTypicalHint: 'Fügt die Beispielliste aus dem Anhang des Leitfadens als Ausgangspunkt hinzu (Leitfaden F.2).', typicalLoaded: 'Typische Anforderungen hinzugefügt',
    funcTitle: 'Funktionsanalyse', funcHint: 'Mit der Hauptfunktion beginnen. „Wie?“ fragen, um Teilfunktionen zu ergänzen, und „Warum?“, um eine abstraktere Funktion darüber zu ergänzen. Aktive Verben verwenden (z. B. „Deckel vereinzeln“).',
    addMain: '+ Hauptfunktion', how: 'Wie?', howTitle: 'Wie wird diese Funktion erreicht? Teilfunktion ergänzen', why: 'Warum?', whyTitle: 'Warum wird diese Funktion gebraucht? Abstraktere Funktion darüber ergänzen',
    mainFn: 'Hauptfunktion', subFn: 'Teilfunktion', fnPh: 'Verb + Objekt', notePh: 'Anmerkung', assignedTo: 'Subsystem', unassigned: 'nicht zugeordnet',
    confirmDeleteFn: 'Diese Funktion mit ihren Teilfunktionen löschen?', noFunctions: 'Noch keine Funktionen. Mit der Hauptfunktion des Systems beginnen.',
    structTitle: 'Systemstruktur', structHint: 'Das System in Subsysteme (Module) gliedern und ihnen die Teilfunktionen zuordnen. Jedes Subsystem ist eine Spalte des System-Kanban.',
    discipline: 'Disziplin', disciplinePh: 'z. B. Mechanik, Elektronik, Software', assignedFns: 'Funktionen', assignFn: '+ Funktion zuordnen',
    modulesLbl: 'Elemente (Karten)', unassignedFns: 'Noch keinem Subsystem zugeordnete Funktionen', allAssigned: 'Alle Teilfunktionen sind einem Subsystem zugeordnet.',
    interfaces: 'Schnittstellen', ifHint: 'Die Schnittstellen zwischen den Subsystemen abstimmen (mechanisch, elektrisch, Daten). Positionierung, Toleranzen, Zentrierelemente und Anschläge beachten.',
    addIf: '+ Schnittstelle hinzufügen', ifType: 'Art', ifMech: 'mechanisch', ifElec: 'elektrisch', ifData: 'Daten / Signal', ifOther: 'sonstige', ifDesc: 'Beschreibung',
    diagram: 'Übersicht', openKanban: 'System-Kanban öffnen',
    customTitle: 'Leitfaden an das Unternehmen anpassen', customLead: 'Der Leitfaden ist ein Arbeitsdokument. Aktivitäten ausblenden, die das Unternehmen mit eigenen Methoden abdeckt, die Form der Aufgabenvergabe wählen und Boards als Unternehmensvorlagen speichern.',
    activitiesShown: 'In diesem Board angezeigte Aktivitäten', allocation: 'Aufgabenvergabe', kanbanOpt: 'Kanban: Aufgaben werden eigenverantwortlich übernommen', scrumbanOpt: 'Scrumban: Aufgaben werden zu Beginn jedes Sprints verteilt',
    sprintWeeks: 'Sprintlänge (Wochen)', wipLimit: 'WIP-Limit für Karten in Bearbeitung (0 = kein Limit)',
    companyTpl: 'Unternehmensvorlagen', companyTplLead: 'Ein Board als Vorlage speichern, z. B. eine typische Struktur und typische Anforderungen aus früheren Projekten. Neue Boards können dann daraus starten.',
    saveTpl: 'Als Unternehmensvorlage speichern', tplName: 'Name der Vorlage', inclCards: 'Elementkarten übernehmen', tplSaved: 'Vorlage gespeichert', noTpl: 'Noch keine Unternehmensvorlagen.',
    boardLang: 'Sprache des Boards (Dokumentation)', guidelineFiles: 'Leitfaden', wipOver: 'WIP-Limit überschritten', sprintInfo: 'Scrumban: Sprints von {n} Wochen. Aufgaben zu Beginn jedes Sprints verteilen.',
    companyTemplate: 'Unternehmensvorlage', exampleName: 'Gehäuse für AM-Prüfstand',
  },
  pt: {
    appName: 'App do Guia de Desenvolvimento para PMEs', appSub: 'com System-Kanban', versionWord: 'Versão',
    viewGuide: 'Guia', viewIdeas: 'A Ideias', viewProject: 'B Requisitos', viewFunctions: 'C Funções', viewStructure: 'D Estrutura',
    viewSystem: 'E System-Kanban', viewCustom: 'F Personalizar',
    welcomeTitle: 'Desenvolver máquinas especiais com o guia',
    welcomeLead: 'Esta ferramenta implementa o guia para o desenvolvimento de máquinas especiais em PMEs: geração de ideias (A), tarefa e requisitos (B), análise de funções (C), estrutura do sistema (D) e planejamento de tarefas e documentação com o System-Kanban (E), adaptável à sua empresa (F). As colunas são os subsistemas, as tags mostram o status e cada cartão documenta seu elemento do conceito até a versão liberada.',
    guideTitle: 'Guia para o desenvolvimento de máquinas especiais', guideLead: 'Resumos de todos os capítulos do guia. Abra uma atividade para trabalhar nela nesta ferramenta.',
    openActivity: 'Abrir atividade', readGuideline: 'Guia completo (PDF)', wordFiles: 'Os arquivos Word para adaptar o guia estão no repositório (pasta guideline/).',
    phase: 'Fase', guideHelp: 'Guia', showHelp: 'Mostrar guia', hideHelp: 'Ocultar guia', processModel: 'Modelo de processo',
    techCatalog: 'Técnicas de criatividade', allPurposes: 'Todas', group: 'Tamanho do grupo', time: 'Tempo necessário', result: 'Resultado',
    strengths: 'Pontos fortes', weaknesses: 'Pontos fracos', category: 'Categoria', howTo: 'Como aplicar',
    ideasTitle: 'Ideias', ideasHint: 'Reúna ideias e princípios de solução, anote a técnica e a função a que se referem e marque-as como selecionadas ou descartadas. Ideias selecionadas podem virar cartões do System-Kanban.',
    addIdea: '+ Adicionar ideia', ideaPh: 'Nova ideia', technique: 'Técnica', ideaStatus: 'Status', statusOpen: 'aberta', statusSelected: 'selecionada', statusRejected: 'descartada',
    forFunction: 'Função', toCard: '→ Cartão', toCardDone: 'Cartão criado', chooseSubsystem: 'Subsistema para o novo cartão',
    morphTitle: 'Matriz morfológica', morphHint: 'As linhas são subfunções da análise de funções, as células são soluções parciais alternativas. Clique em uma célula para escolhê-la; as células escolhidas formam a solução global.',
    addRow: '+ Adicionar linha de função', addOption: '+', optionPh: 'Solução parcial', chooseFunction: 'Escolha uma função',
    reqChecklist: 'Lista de verificação para identificar requisitos', reqChecklistHint: 'Percorra os tópicos principais e marque o que foi considerado. A lista dá sugestões; não é preciso usá-la por completo (guia B.1).',
    loadTypical: 'Carregar requisitos típicos', loadTypicalHint: 'Adiciona a lista de exemplo do anexo do guia como ponto de partida (guia F.2).', typicalLoaded: 'Requisitos típicos adicionados',
    funcTitle: 'Análise de funções', funcHint: 'Comece pela função principal. Pergunte “Como?” para adicionar subfunções e “Por quê?” para adicionar uma função mais abstrata acima. Use verbos ativos (por exemplo, “separar tampas”).',
    addMain: '+ Função principal', how: 'Como?', howTitle: 'Como esta função é realizada? Adicionar subfunção', why: 'Por quê?', whyTitle: 'Por que esta função é necessária? Adicionar uma função mais abstrata acima',
    mainFn: 'Função principal', subFn: 'Subfunção', fnPh: 'Verbo + objeto', notePh: 'Observação', assignedTo: 'Subsistema', unassigned: 'não atribuída',
    confirmDeleteFn: 'Excluir esta função e suas subfunções?', noFunctions: 'Ainda não há funções. Comece pela função principal do sistema.',
    structTitle: 'Estrutura do sistema', structHint: 'Divida o sistema em subsistemas (módulos) e atribua a eles as subfunções. Cada subsistema é uma coluna do System-Kanban.',
    discipline: 'Disciplina', disciplinePh: 'por exemplo mecânica, eletrônica, software', assignedFns: 'Funções', assignFn: '+ Atribuir função',
    modulesLbl: 'Elementos (cartões)', unassignedFns: 'Funções ainda não atribuídas a um subsistema', allAssigned: 'Todas as subfunções estão atribuídas a um subsistema.',
    interfaces: 'Interfaces', ifHint: 'Coordene as interfaces entre os subsistemas (mecânicas, elétricas, de dados). Considere posicionamento, tolerâncias, elementos de centralização e batentes.',
    addIf: '+ Adicionar interface', ifType: 'Tipo', ifMech: 'mecânica', ifElec: 'elétrica', ifData: 'dados / sinal', ifOther: 'outra', ifDesc: 'Descrição',
    diagram: 'Visão geral', openKanban: 'Abrir System-Kanban',
    customTitle: 'Personalizar o guia para a sua empresa', customLead: 'O guia é um documento de trabalho. Oculte atividades que a empresa cobre com métodos próprios, escolha a forma de distribuição de tarefas e salve quadros como modelos da empresa.',
    activitiesShown: 'Atividades exibidas neste quadro', allocation: 'Distribuição de tarefas', kanbanOpt: 'Kanban: as tarefas são assumidas individualmente', scrumbanOpt: 'Scrumban: as tarefas são distribuídas no início de cada sprint',
    sprintWeeks: 'Duração do sprint (semanas)', wipLimit: 'Limite WIP para cartões em andamento (0 = sem limite)',
    companyTpl: 'Modelos da empresa', companyTplLead: 'Salve um quadro como modelo, por exemplo uma estrutura típica e um conjunto de requisitos de projetos anteriores. Novos quadros podem então partir dele.',
    saveTpl: 'Salvar como modelo da empresa', tplName: 'Nome do modelo', inclCards: 'Incluir cartões de elementos', tplSaved: 'Modelo salvo', noTpl: 'Ainda não há modelos da empresa.',
    boardLang: 'Idioma do quadro (documentação)', guidelineFiles: 'Guia', wipOver: 'Limite WIP excedido', sprintInfo: 'Scrumban: sprints de {n} semanas. Distribua as tarefas no início de cada sprint.',
    companyTemplate: 'Modelo da empresa', exampleName: 'Invólucro para célula de teste de MA',
  },
};
for (const l of Object.keys(I18N_ACT)) Object.assign(I18N[l], I18N_ACT[l]);
// English is the default; German and Portuguese can be selected with the language button (stored per browser)
let lang = localStorage.getItem('sk.lang') || 'en';
if (!I18N[lang]) lang = 'en';
const t = (k) => (I18N[lang][k] ?? I18N.en[k] ?? k);
const STATUS = [['not_started', 'notStarted'], ['in_progress', 'inProgress'], ['completed', 'completed']];
const PRIOS = ['low', 'medium', 'high', 'urgent'];

// ------------------------------------------------------------------ state
const S = {
  boards: [], board: null, view: localStorage.getItem('sk.view') || 'system', health: {}, chat: [],
  filters: { tags: new Set(), assignee: '', q: '', hideRejected: false },
  user: localStorage.getItem('sk.user') || '', openCard: null, drag: null,
};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toISOString().slice(0, 10);

function h(html) { const d = document.createElement('template'); d.innerHTML = html.trim(); return d.content.firstElementChild; }

function toast(msg, err = false) {
  const el = h(`<div class="toast${err ? ' err' : ''}">${esc(msg)}</div>`);
  $('#toasts').append(el); setTimeout(() => el.remove(), err ? 5000 : 2400);
}

async function api(method, url, body, isForm = false) {
  const opt = { method, headers: { 'X-User': encodeURIComponent(S.user || '') } };
  if (body !== undefined) {
    if (isForm) opt.body = body;
    else { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
  }
  const r = await fetch(url, opt);
  if (r.status === 401) { location.href = '/login'; throw new Error('auth'); }
  if (!r.ok) {
    let m = r.statusText; try { const j = await r.json(); m = typeof j.detail === 'string' ? j.detail : JSON.stringify(j.detail); } catch (e) { /* */ }
    toast(m, true); throw new Error(m);
  }
  return r.status === 204 ? null : r.json();
}

// ------------------------------------------------------------------ helpers
const colorFor = (name) => { let x = 0; for (const c of name) x = (x * 31 + c.charCodeAt(0)) >>> 0; return `hsl(${x % 360} 55% 45%)`; };
const initials = (n) => n.split(/\s+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase() || '?';
const tagById = (id) => S.board.tags.find((x) => x.id === id);
const tagKey = (key) => S.board.tags.find((x) => x.key === key);
const colById = (id) => S.board.columns.find((c) => c.id === id);
const cardsOf = (colId) => S.board.cards.filter((c) => c.column_id === colId).sort((a, b) => a.position - b.position);
const isRejected = (c) => { const r = tagKey('rejected'); return r && c.tags.includes(r.id); };

function matches(c) {
  const f = S.filters;
  if (f.hideRejected && isRejected(c)) return false;
  if (f.tags.size && ![...f.tags].every((id) => c.tags.includes(id))) return false;
  if (f.assignee && !c.assignees.includes(f.assignee)) return false;
  if (f.q) {
    const hay = [c.title, c.summary, c.concept, ...c.iterations.map((i) => i.text), ...c.versions.map((v) => v.text),
      ...c.checklist.map((i) => i.text), ...c.assignees, ...c.tags.map((id) => tagById(id)?.name)].join(' ').toLowerCase();
    if (!f.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function applyI18n() {
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $('#langBtn').textContent = lang.toUpperCase();
  document.title = `${t('appName')} · System-Kanban`;
  $('#userInitials').textContent = S.user ? initials(S.user) : '?';
  $('#userBtn').title = S.user || t('yourName');
}

const ICON = {
  cal: '<svg width="13" height="13" viewBox="0 0 16 16"><rect x="2" y="3" width="12" height="11" rx="2" stroke-width="1.5"/><path d="M2 7h12M5 1.5v3M11 1.5v3" stroke-width="1.5"/></svg>',
  check: '<svg width="13" height="13" viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="3" stroke-width="1.5"/><path d="M5 8l2 2 4-4" stroke-width="1.6"/></svg>',
  clip: '<svg width="13" height="13" viewBox="0 0 16 16"><path d="M10.5 4.5l-5 5a1.8 1.8 0 002.5 2.5l5.5-5.5a3 3 0 00-4.2-4.2L3.6 7.9a4.2 4.2 0 006 6l4-4" stroke-width="1.4"/></svg>',
  iter: '<svg width="13" height="13" viewBox="0 0 16 16"><path d="M3 8a5 5 0 109-3M12 1.5V5H8.5" stroke-width="1.5"/></svg>',
  dots: '<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="3" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="13" cy="8" r="1.4"/></svg>',
};

// ------------------------------------------------------------------ loading
async function loadBoards() { S.boards = await api('GET', '/api/boards'); }

async function openBoard(id, keepDrawer = false) {
  S.board = await api('GET', `/api/boards/${id}`);
  localStorage.setItem('sk.board', id);
  history.replaceState(null, '', `#board=${id}`);
  if (!keepDrawer) closeDrawer();
  render();
}

function currentBoardId() {
  const m = location.hash.match(/board=(\d+)/);
  return m ? +m[1] : +(localStorage.getItem('sk.board') || 0);
}

// ------------------------------------------------------------------ render root
function render() {
  applyI18n();
  $('#boardName').textContent = S.board ? S.board.name : t('noBoard');
  applyViews();
  $$('#views button').forEach((b) => b.classList.toggle('active', b.dataset.view === S.view));
  $('#views').hidden = !S.board;
  $('#filterbar').hidden = !S.board || !['system', 'tasks'].includes(S.view);
  const main = $('#main');
  main.innerHTML = '';
  if (!S.board) return renderWelcome(main);
  renderFilters();
  renderView(main);
  updateStats();
}

function renderView(main) {
  const v = { tasks: renderTasks, docs: renderDocs, project: renderProject, ai: renderAI, guide: renderGuide, ideas: renderIdeas,
    functions: renderFunctions, structure: renderStructure, custom: renderCustom }[S.view] || renderSystem;
  v(main);
}

function renderWelcome(main) {
  const el = h(`<div class="welcome">
    <h1>${esc(t('welcomeTitle'))}</h1><p class="lead">${esc(t('welcomeLead'))}</p>
    <div class="wcards">
      <button class="wcard" data-a="new"><b>${esc(t('newBoard'))}</b><span>${esc(t('newBoardSub'))}</span></button>
      <button class="wcard" data-a="example"><b>${esc(t('exampleBoard'))}</b><span>${esc(t('exampleBoardSub'))}</span></button>
      <button class="wcard" data-a="import"><b>${esc(t('importBoard'))}</b><span>${esc(t('importBoardSub'))}</span></button>
    </div>
    <div class="explain"><div><b>${esc(t('ex1t'))}</b>${esc(t('ex1'))}</div><div><b>${esc(t('ex2t'))}</b>${esc(t('ex2'))}</div><div><b>${esc(t('ex3t'))}</b>${esc(t('ex3'))}</div></div>
    <div class="blist" ${S.boards.length ? '' : 'hidden'}><h3>${esc(t('yourBoards'))}</h3>
      ${S.boards.map((b) => `<div class="brow" data-id="${b.id}"><b>${esc(b.name)}</b><span class="muted">${b.column_count} ${esc(t('columns'))} · ${b.card_count} ${esc(t('cards'))}</span></div>`).join('')}
    </div></div>`);
  el.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'new') dlgNewBoard();
    if (a === 'import') dlgImport();
    if (a === 'example') {
      const b = await api('POST', '/api/boards', { name: t('exampleName'), template: 'example', language: lang });
      await loadBoards(); openBoard(b.id);
    }
    const row = e.target.closest('.brow'); if (row) openBoard(+row.dataset.id);
  });
  main.append(el);
}

function renderFilters() {
  const box = $('#tagFilters'); box.innerHTML = '';
  for (const tg of S.board.tags) {
    const on = S.filters.tags.has(tg.id);
    const chip = h(`<button class="chip${on ? ' on' : ''}" style="--c:${esc(tg.color)}" title="${esc(tg.description)}"><span class="dot" style="background:${esc(tg.color)}"></span>${esc(tg.name)}</button>`);
    chip.onclick = () => { on ? S.filters.tags.delete(tg.id) : S.filters.tags.add(tg.id); render(); };
    box.append(chip);
  }
  const people = [...new Set(S.board.cards.flatMap((c) => c.assignees))].sort();
  const sel = $('#assigneeFilter');
  sel.innerHTML = `<option value="">${esc(t('allPeople'))}</option>` + people.map((p) => `<option ${p === S.filters.assignee ? 'selected' : ''}>${esc(p)}</option>`).join('');
  $('#hideRejected').checked = S.filters.hideRejected;
}

function updateStats() {
  if (!S.board) return;
  const els = S.board.cards.filter((c) => c.kind === 'element');
  const done = els.filter((c) => c.status === 'completed').length;
  const shown = S.board.cards.filter(matches).length;
  $('#stats').textContent = `${shown} ${t('of')} ${S.board.cards.length} ${t('shown')} · ${done}/${els.length} ${t('completed').toLowerCase()}`;
}

// ------------------------------------------------------------------ card element
function cardEl(c, opts = {}) {
  const tags = c.tags.map(tagById).filter(Boolean);
  const done = c.checklist.filter((i) => i.done).length;
  const overdue = c.due_date && c.status !== 'completed' && c.due_date < today();
  const kindLabel = c.kind === 'overall' ? t('overallSystem') : c.kind === 'submodule' ? t('submodule') : '';
  const cover = c.attachments.find((a) => a.mime.startsWith('image/'));
  const el = h(`<article class="card ${c.kind}${isRejected(c) ? ' rejected' : ''}" tabindex="0" draggable="true" data-id="${c.id}">
    ${PRIOS.indexOf(c.priority) >= 2 ? `<span class="prio ${c.priority}" title="${esc(t(c.priority))}"></span>` : ''}
    ${cover ? `<img class="cover" src="/api/attachments/${cover.id}?inline=true" alt="" loading="lazy" draggable="false">` : ''}
    ${opts.subsys ? `<div class="subsys">${esc(colById(c.column_id)?.name)}</div>` : ''}
    ${kindLabel ? `<div class="kind">${esc(kindLabel)}</div>` : ''}
    <div class="title">${esc(c.title)}</div>
    ${c.summary ? `<div class="sub">${esc(c.summary)}</div>` : (c.concept && c.kind === 'element' ? `<div class="sub">${esc(c.concept)}</div>` : '')}
    ${tags.length ? `<div class="tags">${tags.map((x) => `<span class="tag" style="--c:${esc(x.color)}">${esc(x.name)}</span>`).join('')}</div>` : ''}
    <div class="meta">
      ${c.kind === 'element' ? `<span class="status-pill ${c.status}">${esc(t(STATUS.find((s) => s[0] === c.status)[1]))}</span>` : ''}
      ${c.due_date ? `<span class="m${overdue ? ' overdue' : ''}" title="${overdue ? esc(t('overdue')) : ''}">${ICON.cal}${esc(c.due_date.slice(5).split('-').reverse().join('.'))}</span>` : ''}
      ${c.checklist.length ? `<span class="m">${ICON.check}${done}/${c.checklist.length}</span>` : ''}
      ${c.iterations.length ? `<span class="m" title="${esc(t('iterations'))}">${ICON.iter}${c.iterations.length}</span>` : ''}
      ${c.attachments.length + c.links.length ? `<span class="m">${ICON.clip}${c.attachments.length + c.links.length}</span>` : ''}
      ${c.versions.some((v) => v.text) ? `<span class="m" title="${esc(t('finalVersion'))}">v${esc(c.versions[c.versions.length - 1].version)}</span>` : ''}
      <span class="avatars">${c.assignees.slice(0, 4).map((a) => `<span class="avatar" style="background:${colorFor(a)}" title="${esc(a)}">${esc(initials(a))}</span>`).join('')}</span>
    </div>
    ${c.kind === 'element' && c.progress > 0 ? `<div class="progress"><i style="width:${c.progress}%"></i></div>` : ''}
  </article>`);
  el.addEventListener('click', () => openDrawer(c.id));
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter') openDrawer(c.id); });
  el.addEventListener('dragstart', (e) => { S.drag = { type: 'card', id: c.id }; el.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(c.id)); });
  el.addEventListener('dragend', () => { el.classList.remove('dragging'); S.drag = null; $$('.drop-before,.drop-hover').forEach((x) => x.classList.remove('drop-before', 'drop-hover')); });
  return el;
}

function dropIndex(list, y) {
  const items = $$('.card:not(.dragging)', list);
  for (let i = 0; i < items.length; i++) {
    const r = items[i].getBoundingClientRect();
    if (y < r.top + r.height / 2) return { i, before: items[i] };
  }
  return { i: items.length, before: null };
}

function wireDrop(list, onDrop) {
  list.addEventListener('dragover', (e) => {
    if (!S.drag || S.drag.type !== 'card') return;
    e.preventDefault();
    $$('.drop-before').forEach((x) => x.classList.remove('drop-before'));
    list.classList.add('drop-hover');
    const { before } = dropIndex(list, e.clientY);
    if (before) before.classList.add('drop-before');
  });
  list.addEventListener('dragleave', (e) => { if (!list.contains(e.relatedTarget)) list.classList.remove('drop-hover'); });
  list.addEventListener('drop', async (e) => {
    e.preventDefault(); list.classList.remove('drop-hover');
    if (!S.drag) return;
    const id = S.drag.id; const { before } = dropIndex(list, e.clientY);
    await onDrop(id, before ? +before.dataset.id : null);
  });
}

// ------------------------------------------------------------------ system view
function renderSystem(main) {
  const board = h('<div class="board"></div>');
  for (const col of S.board.columns) {
    const all = cardsOf(col.id);
    const cards = all.filter(matches);
    const colEl = h(`<section class="column${col.is_overall ? ' overall' : ''}" data-col="${col.id}">
      <div class="col-head" draggable="${col.is_overall ? 'false' : 'true'}"><span class="bar"></span><h3 title="${esc(col.name)}">${esc(col.name)}</h3><span class="count">${cards.length}</span><button class="kebab" title="…">${ICON.dots}</button></div>
      <div class="col-type">${esc(col.is_overall ? t('overallSystem') : t('subsystem'))}</div>
      <div class="cards"></div>
      <button class="add-card">${esc(t('addCard'))}</button></section>`);
    const list = $('.cards', colEl);
    cards.forEach((c) => list.append(cardEl(c)));
    wireDrop(list, async (id, beforeId) => {
      const ids = cardsOf(col.id).map((c) => c.id).filter((x) => x !== id);
      let pos = beforeId ? ids.indexOf(beforeId) : ids.length;
      await api('POST', `/api/cards/${id}/move`, { column_id: col.id, position: Math.max(pos, 0) });
      await openBoard(S.board.id, true);
    });
    $('.add-card', colEl).onclick = () => quickAdd(colEl, col);
    $('.kebab', colEl).onclick = (e) => { e.stopPropagation(); columnMenu(e.currentTarget, col); };
    $('h3', colEl).ondblclick = () => dlgColumn(col);
    const head = $('.col-head', colEl);
    head.addEventListener('dragstart', (e) => { S.drag = { type: 'col', id: col.id }; e.dataTransfer.setData('text/plain', 'col'); });
    colEl.addEventListener('dragover', (e) => { if (S.drag?.type === 'col' && !col.is_overall) e.preventDefault(); });
    colEl.addEventListener('drop', async (e) => {
      if (S.drag?.type !== 'col' || S.drag.id === col.id) return;
      e.preventDefault();
      const ids = S.board.columns.map((c) => c.id).filter((x) => x !== S.drag.id);
      ids.splice(ids.indexOf(col.id), 0, S.drag.id);
      await api('POST', `/api/boards/${S.board.id}/columns/reorder`, { ids });
      await openBoard(S.board.id, true);
    });
    board.append(colEl);
  }
  const add = h(`<button class="add-column">${esc(t('addColumn'))}<small>${esc(t('addColumnSub'))}</small></button>`);
  add.onclick = () => dlgColumn(null);
  board.append(add);
  main.append(board);
}

function quickAdd(colEl, col) {
  const btn = $('.add-card', colEl);
  const form = h(`<div style="padding:0 8px 10px"><input class="inp" placeholder="${esc(t('title'))}" maxlength="300"></div>`);
  btn.replaceWith(form);
  const inp = $('input', form); inp.focus();
  let finished = false;
  const done = async (save) => {
    if (finished) return; finished = true;
    const v = inp.value.trim();
    if (save && v) {
      const task = tagKey('task');
      await api('POST', `/api/boards/${S.board.id}/cards`, { column_id: col.id, title: v, tags: task ? [task.id] : [] });
      await openBoard(S.board.id, true);
    } else render();
  };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); });
  inp.addEventListener('blur', () => done(true));
}

function columnMenu(anchor, col) {
  const idx = S.board.columns.indexOf(col);
  const items = [['renameColumn', () => dlgColumn(col)]];
  if (!col.is_overall) {
    if (idx > 1) items.push(['moveLeft', () => moveCol(col, -1)]);
    if (idx < S.board.columns.length - 1) items.push(['moveRight', () => moveCol(col, 1)]);
    items.push(['deleteColumn', async () => { if (confirm(t('confirmDeleteColumn'))) { await api('DELETE', `/api/columns/${col.id}`); openBoard(S.board.id); } }]);
  }
  popMenu(anchor, items.map(([k, fn]) => ({ label: t(k), fn })));
}

async function moveCol(col, d) {
  const ids = S.board.columns.map((c) => c.id); const i = ids.indexOf(col.id);
  [ids[i], ids[i + d]] = [ids[i + d], ids[i]];
  await api('POST', `/api/boards/${S.board.id}/columns/reorder`, { ids }); openBoard(S.board.id, true);
}

function popMenu(anchor, items) {
  $$('.menu.pop').forEach((m) => m.remove());
  const m = h('<div class="menu pop"></div>');
  for (const it of items) {
    if (it.sep) { m.append(h('<div class="sep"></div>')); continue; }
    const b = h(`<button>${esc(it.label)}</button>`); b.onclick = () => { m.remove(); it.fn(); }; m.append(b);
  }
  const r = anchor.getBoundingClientRect();
  Object.assign(m.style, { position: 'fixed', top: `${r.bottom + 4}px`, left: `${Math.min(r.left, innerWidth - 270)}px` });
  document.body.append(m);
  setTimeout(() => document.addEventListener('click', () => m.remove(), { once: true }));
}

// ------------------------------------------------------------------ task view
// Classic Kanban status view (guideline Fig. E.1): columns are workflow states. The "In progress" state is subdivided by
// the workflow tags On Hold, Testing and Waiting for Approval. By default only cards tagged "Task" are shown
// (filter by "Task" = classic Kanban view); the switch shows all element and submodule cards.
const FLOW = [
  { key: 'on_hold', label: 'onHoldCol', tag: 'on_hold' },
  { key: 'not_started', label: 'notStarted', status: 'not_started' },
  { key: 'in_progress', label: 'inProgress', status: 'in_progress' },
  { key: 'testing', label: 'testingCol', tag: 'testing' },
  { key: 'waiting_approval', label: 'approvalCol', tag: 'waiting_approval' },
  { key: 'completed', label: 'completed', status: 'completed' },
];
function flowOf(c) {
  if (c.status === 'completed') return 'completed';
  for (const k of ['on_hold', 'waiting_approval', 'testing']) { const tg = tagKey(k); if (tg && c.tags.includes(tg.id)) return k; }
  return c.status;
}
function renderTasks(main) {
  const task = tagKey('task');
  const all = localStorage.getItem('sk.allCards') === '1';
  const pool = S.board.cards.filter((c) => (all ? true : c.kind === 'element' && (!task || c.tags.includes(task.id))) && matches(c));
  const bar = h(`<div class="taskbar"><span class="muted">${esc(t(all ? 'allCardsHint' : 'taskViewHint'))}</span>
    <label class="check"><input type="checkbox" id="allCards" ${all ? 'checked' : ''}> ${esc(t('showAllCards'))}</label></div>`);
  $('#allCards', bar).onchange = (e) => { localStorage.setItem('sk.allCards', e.target.checked ? '1' : '0'); render(); };
  const st = settings();
  if (st.allocation === 'scrumban') bar.append(h(`<span class="sprint">${esc(t('sprintInfo').replace('{n}', st.sprint_weeks || 2))}</span>`));
  main.append(bar);
  const board = h(`<div class="board"></div>`);
  const flowTags = ['on_hold', 'testing', 'waiting_approval'].map(tagKey).filter(Boolean).map((x) => x.id);
  for (const col of FLOW) {
    if (col.tag && !tagKey(col.tag)) continue;
    const cards = pool.filter((c) => flowOf(c) === col.key).sort((a, b) => PRIOS.indexOf(b.priority) - PRIOS.indexOf(a.priority) || (a.due_date || '9').localeCompare(b.due_date || '9'));
    const over = col.key === 'in_progress' && +st.wip_limit > 0 && cards.length > +st.wip_limit;
    const colEl = h(`<section class="column${over ? ' wip-over' : ''}"><div class="col-head" style="cursor:default"><span class="bar"></span><h3>${esc(t(col.label))}</h3><span class="count" title="${over ? esc(t('wipOver')) : ''}">${cards.length}${col.key === 'in_progress' && +st.wip_limit > 0 ? ` / ${+st.wip_limit}` : ''}</span></div><div class="cards"></div></section>`);
    const list = $('.cards', colEl);
    cards.forEach((c) => list.append(cardEl(c, { subsys: true })));
    if (!pool.length && col.key === 'not_started') list.append(h(`<p class="muted" style="padding:6px">${esc(t('noTasks'))}</p>`));
    wireDrop(list, async (id) => {
      const c = S.board.cards.find((x) => x.id === id);
      const tags = c.tags.filter((x) => !flowTags.includes(x));
      const patch = { tags };
      if (col.tag) { tags.push(tagKey(col.tag).id); if (col.tag !== 'on_hold' || c.status === 'completed') patch.status = 'in_progress'; }
      else patch.status = col.status;
      if (patch.status === 'in_progress') patch.progress = Math.max(c.progress, 10);
      if (patch.status === 'completed') patch.progress = 100;
      await api('PATCH', `/api/cards/${id}`, patch); await openBoard(S.board.id, true);
    });
    board.append(colEl);
  }
  main.append(board);
}

// ------------------------------------------------------------------ documentation view
function mdToHtml(md) {
  const out = []; let list = false; let table = false;
  for (const ln of md.split('\n')) {
    if (ln.startsWith('| ')) {
      const cells = ln.trim().replace(/^\||\|$/g, '').split('|').map((c) => esc(c.trim()));
      if (cells.join('').replace(/[-\s]/g, '') === '') continue;
      if (!table) { out.push('<table><tr>' + cells.map((c) => `<th>${c}</th>`).join('') + '</tr>'); table = true; }
      else out.push('<tr>' + cells.map((c) => `<td>${c}</td>`).join('') + '</tr>');
      continue;
    }
    if (table) { out.push('</table>'); table = false; }
    let e = esc(ln).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|\s)\*(?!\s)(.+?)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    const m = ln.match(/^(#{1,6}) /); const item = ln.startsWith('- ');
    if (list && !item) { out.push('</ul>'); list = false; }
    if (m) { const n = m[1].length; out.push(`<h${n}>${e.slice(n + 1)}</h${n}>`); }
    else if (item) { if (!list) { out.push('<ul>'); list = true; } out.push(`<li>${e.slice(2).replace('[x]', '☑').replace('[ ]', '☐')}</li>`); }
    else if (ln.trim()) out.push(`<p>${e}</p>`);
  }
  if (list) out.push('</ul>');
  if (table) out.push('</table>');
  return out.join('\n');
}

async function renderDocs(main) {
  const r = await fetch(`/api/boards/${S.board.id}/documentation.md?download=false`);
  const md = await r.text();
  const tools = h(`<div class="docs-tools"><a class="btn small" href="/api/boards/${S.board.id}/documentation.md">${esc(t('download'))}</a><a class="btn small primary" target="_blank" href="/api/boards/${S.board.id}/documentation.html">${esc(t('print'))}</a></div>`);
  const doc = h(`<article class="docs">${mdToHtml(md)}</article>`);
  $$('h3', doc).forEach((el) => {
    const title = el.textContent.replace(/^[\d.]+\s/, '');
    const c = S.board.cards.find((x) => x.title === title);
    if (c) el.onclick = () => openDrawer(c.id);
  });
  main.append(tools, doc);
}


// ------------------------------------------------------------------ project view (task definition, requirements, notes)
function saveBoardField(field, value) { saveAct(field, value); }

function renderProject(main) {
  const b = S.board;
  const g = G();
  const el = h(`<div class="page">
    <section class="panel"><h2>${esc(t('taskDef'))}</h2><p class="hint">${esc(t('taskDefHint'))}</p>
      <textarea class="inp big" id="pTask" placeholder="${esc(t('taskDefPh'))}">${esc(b.task_definition || '')}</textarea></section>
    <section class="panel"><h2>${esc(t('reqChecklist'))}</h2><p class="hint">${esc(t('reqChecklistHint'))}</p>
      <div class="cl-grid">${g.checklist.map(([k, l, hint]) => `<label class="cl-item"><input type="checkbox" data-cl="${k}" ${b.req_checklist?.[k] ? 'checked' : ''}><span><b>${esc(l)}</b><small>${esc(hint)}</small></span></label>`).join('')}</div>
      <p class="muted small">${esc(g.checklistSource)}</p></section>
    <section class="panel"><div class="panel-head"><h2>${esc(t('reqs'))}</h2><span class="spacer"></span><button class="btn small" id="pTyp" title="${esc(t('loadTypicalHint'))}">${esc(t('loadTypical'))}</button></div><p class="hint">${esc(t('reqsHint'))}</p><div id="reqs"></div></section>
    <section class="panel"><h2>${esc(t('notes'))}</h2><p class="hint">${esc(t('notesHint'))}</p>
      <textarea class="inp big" id="pNotes">${esc(b.context_notes || '')}</textarea></section>
  </div>`);
  el.prepend(helpBox('B'));
  $$('[data-cl]', el).forEach((c) => { c.onchange = () => saveAct('req_checklist', { ...(b.req_checklist || {}), [c.dataset.cl]: c.checked }); });
  $('#pTyp', el).onclick = async () => {
    for (const [category, title, binding, value, priority, criticality, stakeholder] of g.typical) {
      b.requirements.push(await api('POST', `/api/boards/${b.id}/requirements`, { category, title, binding, value, priority, criticality, stakeholder }));
    }
    toast(t('typicalLoaded')); draw();
  };
  $('#pTask', el).oninput = (e) => saveBoardField('task_definition', e.target.value);
  $('#pNotes', el).oninput = (e) => saveBoardField('context_notes', e.target.value);
  const box = $('#reqs', el);
  const sel = (opts, v) => opts.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('');
  const prio = [['low', t('low')], ['medium', t('medium')], ['high', t('high')]];
  const draw = () => {
    box.innerHTML = '';
    for (const [cat, label] of [['non_technical', t('nonTech')], ['technical', t('tech')]]) {
      const rows = b.requirements.filter((r) => r.category === cat);
      const tbl = h(`<div class="req-group"><h3>${esc(label)}</h3><div class="table-wrap"><table class="req">
        <thead><tr><th style="width:52px">${esc(t('reqNo'))}</th><th>${esc(t('reqTitle'))}</th><th style="width:130px">${esc(t('reqFD'))}</th><th>${esc(t('reqValue'))}</th>
        <th style="width:105px">${esc(t('reqPrio'))}</th><th style="width:105px">${esc(t('reqCrit'))}</th><th style="width:120px">${esc(t('reqStake'))}</th><th>${esc(t('reqNote'))}</th><th style="width:30px"></th></tr></thead>
        <tbody></tbody></table></div><button class="add-card" style="margin:8px 0 0">${esc(t('addReq'))}</button></div>`);
      const tb = $('tbody', tbl);
      for (const r of rows) {
        const tr = h(`<tr data-id="${r.id}">
          <td><input data-k="code" value="${esc(r.code)}"></td><td><input data-k="title" value="${esc(r.title)}"></td>
          <td><select data-k="binding">${sel([['fixed', t('fixed')], ['desired', t('desired')]], r.binding)}</select></td>
          <td><input data-k="value" value="${esc(r.value)}"></td>
          <td><select data-k="priority">${sel(prio, r.priority)}</select></td>
          <td><select data-k="criticality">${sel([['', '–'], ...prio], r.criticality)}</select></td>
          <td><input data-k="stakeholder" value="${esc(r.stakeholder)}"></td>
          <td><input data-k="note" value="${esc([r.note, r.fulfillment].filter(Boolean).join(' '))}"></td>
          <td><button class="x" title="${esc(t('del'))}">✕</button></td></tr>`);
        $$('[data-k]', tr).forEach((inp) => {
          inp.addEventListener('change', async () => {
            const patch = { [inp.dataset.k]: inp.value }; if (inp.dataset.k === 'note') patch.fulfillment = '';
            const nr = await api('PATCH', `/api/requirements/${r.id}`, patch); Object.assign(r, nr);
          });
        });
        $('.x', tr).onclick = async () => { await api('DELETE', `/api/requirements/${r.id}`); b.requirements = b.requirements.filter((x) => x.id !== r.id); draw(); };
        tb.append(tr);
      }
      $('.add-card', tbl).onclick = async () => {
        const nr = await api('POST', `/api/boards/${b.id}/requirements`, { title: '…', category: cat });
        b.requirements.push(nr); draw();
        const inp = $(`tr[data-id="${nr.id}"] input[data-k=title]`, box); inp.select(); inp.focus();
      };
      box.append(tbl);
    }
  };
  draw();
  main.append(el);
}

// ------------------------------------------------------------------ guideline content (guide.js) and activity views A, C, D, F
const G = () => (window.GUIDE && (window.GUIDE[lang] || window.GUIDE.en)) || null;
const uid = () => Math.random().toString(36).slice(2, 9);
const ACT_VIEWS = { A: 'ideas', B: 'project', C: 'functions', D: 'structure', E: 'system' };
const settings = () => ({ activities: {}, wip_limit: 0, allocation: 'kanban', sprint_weeks: 2, ...(S.board?.settings || {}) });
const actOn = (k) => settings().activities?.[k] !== false;

function helpBox(act) {
  const g = G(); if (!g) return document.createTextNode('');
  const a = g.activities[act];
  const open = localStorage.getItem(`sk.help.${act}`) !== '0';
  const el = h(`<details class="panel help" ${open ? 'open' : ''}><summary><span class="act-badge">${act}</span> ${esc(t('guideHelp'))}: ${esc(a.title)}</summary>
    ${a.chapters.map((c) => `<div class="chap"><span class="ctype ${c.type}">${esc(c.type === 'theory' ? g.theory : g.task)}</span><b>${esc(c.title)}</b><p>${esc(c.text)}</p></div>`).join('')}
    <p class="hint"><a href="/guideline/${esc(g.pdf)}" target="_blank">${esc(t('readGuideline'))} →</a></p></details>`);
  el.addEventListener('toggle', () => localStorage.setItem(`sk.help.${act}`, el.open ? '1' : '0'));
  return el;
}

function renderGuide(main) {
  const g = G(); if (!g) return;
  const page = h(`<div class="page"><section class="panel"><h2>${esc(t('guideTitle'))}</h2><p class="hint">${esc(t('guideLead'))}</p>
    ${g.intro.map((p) => `<p>${esc(p)}</p>`).join('')}
    <div class="phases">${g.phases.map((p, i) => `<span class="phase">${i + 1}. ${esc(p)}</span>`).join('<span class="arrow">→</span>')}</div>
    <p><a class="btn small primary" href="/guideline/${esc(g.pdf)}" target="_blank">${esc(t('readGuideline'))}</a> <span class="muted">${esc(t('wordFiles'))}</span></p></section>
    <div class="act-grid"></div></div>`);
  const grid = $('.act-grid', page);
  for (const [k, a] of Object.entries(g.activities)) {
    const card = h(`<section class="panel act"><div class="panel-head"><span class="act-badge big">${k}</span><h2>${esc(a.title)}</h2></div>
      <p class="muted">${esc(t('phase'))}: ${esc(a.phase)}</p>
      ${a.chapters.map((c) => `<details class="chap"><summary><span class="ctype ${c.type}">${esc(c.type === 'theory' ? g.theory : g.task)}</span> ${esc(c.title)}</summary><p>${esc(c.text)}</p></details>`).join('')}
      <button class="btn small" data-v="${a.view}">${esc(t('openActivity'))} →</button></section>`);
    $('button', card).onclick = () => { S.view = a.view; localStorage.setItem('sk.view', S.view); render(); };
    grid.append(card);
  }
  main.append(page);
}

// board JSON fields (ideas, functions, interfaces, morph, req_checklist, settings) are saved together, debounced
let actTimer = null; const actPending = {};
function saveAct(field, value, now = false) {
  S.board[field] = value; actPending[field] = value;
  clearTimeout(actTimer);
  actTimer = setTimeout(async () => {
    const patch = { ...actPending }; Object.keys(actPending).forEach((k) => delete actPending[k]);
    const b = await api('PATCH', `/api/boards/${S.board.id}`, patch); S.board.updated_at = b.updated_at;
  }, now ? 0 : 500);
}
const fnName = (id) => (S.board.functions || []).find((f) => f.id === id)?.name || '';
const fnDepth = (f) => { let d = 0; let p = f.parent; const all = S.board.functions || []; while (p && d < 20) { d++; p = all.find((x) => x.id === p)?.parent; } return d; };
function fnOrdered() {
  const all = S.board.functions || []; const out = [];
  const walk = (parent) => all.filter((f) => (f.parent || '') === parent).forEach((f) => { out.push(f); walk(f.id); });
  walk(''); all.filter((f) => !out.includes(f)).forEach((f) => out.push(f));
  return out;
}
const fnOptions = (sel, emptyLabel = '–') => `<option value="">${esc(emptyLabel)}</option>` + fnOrdered().map((f) => `<option value="${esc(f.id)}" ${f.id === sel ? 'selected' : ''}>${'  '.repeat(fnDepth(f))}${esc(f.name)}</option>`).join('');

// ---- A: idea generation
function renderIdeas(main) {
  const g = G();
  const page = h(`<div class="page"></div>`);
  page.append(helpBox('A'));
  // technique catalog
  const purpose = localStorage.getItem('sk.techPurpose') || '';
  const cat = h(`<section class="panel"><h2>${esc(t('techCatalog'))}</h2>
    <div class="chips" id="tp"><button class="chip${purpose ? '' : ' on'}" data-p="">${esc(t('allPurposes'))}</button>${Object.entries(g.purposes).map(([k, v]) => `<button class="chip${purpose === k ? ' on' : ''}" data-p="${k}">${esc(v)}</button>`).join('')}</div>
    <div class="tech-grid">${g.techniques.filter((x) => !purpose || x.purposes.includes(purpose)).map((x) => `<details class="tech"><summary><b>${esc(x.name)}</b><span class="muted">${esc(x.purposes.map((p) => g.purposes[p]).join(', '))} · ${esc(g.approaches[x.approach])}</span></summary>
      <dl><dt>${esc(t('category'))}</dt><dd>${esc(x.cat)}, ${esc(g.approaches[x.approach])}</dd><dt>${esc(t('group'))}</dt><dd>${esc(x.group)}</dd><dt>${esc(t('time'))}</dt><dd>${esc(x.time)}</dd>
      <dt>${esc(t('result'))}</dt><dd>${esc(x.result)}</dd><dt>${esc(t('strengths'))}</dt><dd>${esc(x.strengths)}</dd><dt>${esc(t('weaknesses'))}</dt><dd>${esc(x.weaknesses)}</dd></dl>
      <p><b>${esc(t('howTo'))}.</b> ${esc(x.howto)}</p></details>`).join('')}</div></section>`);
  $$('#tp .chip', cat).forEach((b) => { b.onclick = () => { localStorage.setItem('sk.techPurpose', b.dataset.p); render(); }; });
  page.append(cat);
  // ideas
  const ideas = () => S.board.ideas || (S.board.ideas = []);
  const ip = h(`<section class="panel"><h2>${esc(t('ideasTitle'))}</h2><p class="hint">${esc(t('ideasHint'))}</p><div class="table-wrap"><table class="req ideas"><thead><tr>
    <th>${esc(t('ideasTitle'))}</th><th style="width:170px">${esc(t('technique'))}</th><th style="width:210px">${esc(t('forFunction'))}</th><th style="width:130px">${esc(t('ideaStatus'))}</th><th style="width:90px"></th><th style="width:30px"></th></tr></thead><tbody></tbody></table></div>
    <button class="add-card" style="margin:8px 0 0">${esc(t('addIdea'))}</button></section>`);
  const tb = $('tbody', ip);
  const drawIdeas = () => {
    tb.innerHTML = '';
    ideas().forEach((it, i) => {
      const tr = h(`<tr class="st-${esc(it.status || 'open')}"><td><input data-k="title" value="${esc(it.title)}" placeholder="${esc(t('ideaPh'))}"></td>
        <td><select data-k="technique"><option value="">–</option>${g.techniques.map((x) => `<option value="${x.key}" ${x.key === it.technique ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></td>
        <td><select data-k="function_id">${fnOptions(it.function_id)}</select></td>
        <td><select data-k="status">${['open', 'selected', 'rejected'].map((s) => `<option value="${s}" ${s === (it.status || 'open') ? 'selected' : ''}>${esc(t('status' + s[0].toUpperCase() + s.slice(1)))}</option>`).join('')}</select></td>
        <td><button class="btn small" data-a="card" title="${esc(t('toCard'))}">${esc(t('toCard'))}</button></td><td><button class="x" title="${esc(t('del'))}">✕</button></td></tr>`);
      $$('[data-k]', tr).forEach((inp) => { inp.addEventListener('change', () => { ideas()[i][inp.dataset.k] = inp.value; saveAct('ideas', ideas()); if (inp.dataset.k === 'status') tr.className = `st-${inp.value}`; }); });
      $('.x', tr).onclick = () => { ideas().splice(i, 1); saveAct('ideas', ideas(), true); drawIdeas(); };
      $('[data-a=card]', tr).onclick = () => ideaToCard(it);
      tb.append(tr);
    });
  };
  $('.add-card', ip).onclick = () => { ideas().push({ id: uid(), title: '', technique: '', function_id: '', status: 'open', author: S.user }); saveAct('ideas', ideas()); drawIdeas(); $('tr:last-child input', tb).focus(); };
  drawIdeas();
  page.append(ip);
  // morphological box
  const morph = () => S.board.morph || (S.board.morph = []);
  const mp = h(`<section class="panel"><h2>${esc(t('morphTitle'))}</h2><p class="hint">${esc(t('morphHint'))}</p><div class="morph"></div>
    <button class="add-card" style="margin:8px 0 0">${esc(t('addRow'))}</button></section>`);
  const box = $('.morph', mp);
  const drawMorph = () => {
    box.innerHTML = '';
    morph().forEach((row, i) => {
      const r = h(`<div class="mrow"><select class="mfn">${fnOptions(row.function_id, t('chooseFunction'))}</select><div class="mopts"></div><button class="btn small" data-a="add" title="${esc(t('optionPh'))}">${esc(t('addOption'))}</button><button class="x" title="${esc(t('del'))}">✕</button></div>`);
      const opts = $('.mopts', r);
      row.options.forEach((o, j) => {
        const c = h(`<div class="mopt${row.chosen === j ? ' on' : ''}"><span contenteditable="true">${esc(o)}</span><button class="x">✕</button></div>`);
        c.onclick = (e) => { if (e.target.closest('[contenteditable]') || e.target.closest('.x')) return; row.chosen = row.chosen === j ? null : j; saveAct('morph', morph()); drawMorph(); };
        $('span', c).oninput = (e) => { row.options[j] = e.target.innerText.trim(); saveAct('morph', morph()); };
        $('.x', c).onclick = () => { row.options.splice(j, 1); if (row.chosen === j) row.chosen = null; else if (row.chosen > j) row.chosen--; saveAct('morph', morph(), true); drawMorph(); };
        opts.append(c);
      });
      $('.mfn', r).onchange = (e) => { row.function_id = e.target.value; saveAct('morph', morph()); };
      $('[data-a=add]', r).onclick = () => { row.options.push(t('optionPh')); saveAct('morph', morph()); drawMorph(); const s = $$('.mopt span', box).filter((x, k) => k >= 0); const last = $$('.mrow', box)[i].querySelectorAll('.mopt span'); const el = last[last.length - 1]; el.focus(); getSelection().selectAllChildren(el); };
      $('.x', r).onclick = () => { morph().splice(i, 1); saveAct('morph', morph(), true); drawMorph(); };
      box.append(r);
    });
  };
  $('.add-card', mp).onclick = () => { morph().push({ function_id: '', options: [], chosen: null }); saveAct('morph', morph()); drawMorph(); };
  drawMorph();
  page.append(mp);
  main.append(page);
}

function ideaToCard(it) {
  const cols = S.board.columns;
  dialog(`<h2>${esc(t('toCard'))}: ${esc(it.title)}</h2><div class="field"><label>${esc(t('chooseSubsystem'))}</label>
    <select id="icCol">${cols.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
    <div class="actions"><button class="btn" data-close>${esc(t('cancel'))}</button><button class="btn primary" id="icGo">${esc(t('create'))}</button></div>`,
  (dl, close) => {
    $('#icGo', dl).onclick = async () => {
      const task = tagKey('task');
      const concept = [it.description, it.function_id ? `${t('forFunction')}: ${fnName(it.function_id)}` : ''].filter(Boolean).join('\n');
      await api('POST', `/api/boards/${S.board.id}/cards`, { column_id: +$('#icCol', dl).value, title: it.title || t('ideaPh'), concept, tags: task ? [task.id] : [] });
      close(); toast(t('toCardDone')); await openBoard(S.board.id, true);
    };
  });
}

// ---- C: function analysis
function renderFunctions(main) {
  const page = h(`<div class="page"></div>`);
  page.append(helpBox('C'));
  const fns = () => S.board.functions || (S.board.functions = []);
  const colOf = (id) => S.board.columns.filter((c) => (c.function_ids || []).includes(id)).map((c) => c.name);
  const panel = h(`<section class="panel"><div class="panel-head"><h2>${esc(t('funcTitle'))}</h2><span class="spacer"></span><button class="btn small primary" id="fMain">${esc(t('addMain'))}</button></div>
    <p class="hint">${esc(t('funcHint'))}</p><div class="ftree"></div></section>`);
  const tree = $('.ftree', panel);
  const add = (parent, kind = 'sub') => { const f = { id: uid(), parent, kind, name: '', note: '' }; fns().push(f); saveAct('functions', fns()); draw(); const inp = $(`[data-id="${f.id}"] input.fname`, tree); inp && inp.focus(); return f; };
  const draw = () => {
    tree.innerHTML = '';
    if (!fns().length) tree.append(h(`<p class="muted">${esc(t('noFunctions'))}</p>`));
    for (const f of fnOrdered()) {
      const cols = colOf(f.id); const leaf = !fns().some((x) => x.parent === f.id);
      const row = h(`<div class="fnode ${f.kind === 'main' ? 'main' : ''}" data-id="${esc(f.id)}" style="--d:${fnDepth(f)}">
        <select class="fkind"><option value="main" ${f.kind === 'main' ? 'selected' : ''}>${esc(t('mainFn'))}</option><option value="sub" ${f.kind !== 'main' ? 'selected' : ''}>${esc(t('subFn'))}</option></select>
        <input class="inp fname" value="${esc(f.name)}" placeholder="${esc(t('fnPh'))}">
        <input class="inp fnote" value="${esc(f.note || '')}" placeholder="${esc(t('notePh'))}">
        <span class="fcol ${cols.length || !leaf ? '' : 'warn'}" title="${esc(t('assignedTo'))}">${esc(cols.join(', ') || (leaf ? t('unassigned') : ''))}</span>
        <button class="btn small" data-a="how" title="${esc(t('howTitle'))}">${esc(t('how'))}</button>
        <button class="btn small" data-a="why" title="${esc(t('whyTitle'))}">${esc(t('why'))}</button>
        <button class="x" title="${esc(t('del'))}">✕</button></div>`);
      $('.fname', row).oninput = (e) => { f.name = e.target.value; saveAct('functions', fns()); };
      $('.fnote', row).oninput = (e) => { f.note = e.target.value; saveAct('functions', fns()); };
      $('.fkind', row).onchange = (e) => { f.kind = e.target.value; saveAct('functions', fns()); row.classList.toggle('main', f.kind === 'main'); };
      $('[data-a=how]', row).onclick = () => add(f.id);
      $('[data-a=why]', row).onclick = () => { const p = { id: uid(), parent: f.parent || '', kind: f.kind, name: '', note: '' }; f.parent = p.id; if (f.kind === 'main') f.kind = 'sub'; fns().push(p); saveAct('functions', fns()); draw(); $(`[data-id="${p.id}"] input.fname`, tree).focus(); };
      $('.x', row).onclick = () => {
        const kill = new Set([f.id]); let grew = true;
        while (grew) { grew = false; for (const x of fns()) if (kill.has(x.parent) && !kill.has(x.id)) { kill.add(x.id); grew = true; } }
        if (kill.size > 1 && !confirm(t('confirmDeleteFn'))) return;
        S.board.functions = fns().filter((x) => !kill.has(x.id)); saveAct('functions', S.board.functions, true);
        for (const c of S.board.columns) if ((c.function_ids || []).some((x) => kill.has(x))) { c.function_ids = c.function_ids.filter((x) => !kill.has(x)); api('PATCH', `/api/columns/${c.id}`, { function_ids: c.function_ids }); }
        draw();
      };
      tree.append(row);
    }
  };
  $('#fMain', panel).onclick = () => add('', 'main');
  draw();
  page.append(panel);
  main.append(page);
}

// ---- D: system structure
function renderStructure(main) {
  const page = h(`<div class="page"></div>`);
  page.append(helpBox('D'));
  const b = S.board; const fns = b.functions || [];
  const leafs = fns.filter((f) => !fns.some((x) => x.parent === f.id));
  const assigned = new Set(b.columns.flatMap((c) => c.function_ids || []));
  // overview diagram
  page.append(structureDiagram());
  const panel = h(`<section class="panel"><div class="panel-head"><h2>${esc(t('structTitle'))}</h2><span class="spacer"></span>
    <button class="btn small" id="sAdd">${esc(t('addColumn'))}</button><button class="btn small primary" id="sOpen">${esc(t('openKanban'))} →</button></div>
    <p class="hint">${esc(t('structHint'))}</p><div class="subsys-grid"></div></section>`);
  const grid = $('.subsys-grid', panel);
  for (const col of b.columns) {
    const cards = cardsOf(col.id).filter((c) => c.kind === 'element');
    const ids = col.function_ids || [];
    const el = h(`<div class="subsys-card${col.is_overall ? ' overall' : ''}"><div class="sc-head"><input class="inp sc-name" value="${esc(col.name)}"><span class="muted">${esc(col.is_overall ? t('overallSystem') : t('subsystem'))}</span></div>
      <div class="field"><label>${esc(t('discipline'))}</label><input class="inp sc-disc" value="${esc(col.discipline || '')}" placeholder="${esc(t('disciplinePh'))}"></div>
      <div class="field"><label>${esc(t('assignedFns'))}</label><div class="fchips">${ids.map((id) => `<span class="fchip" data-id="${esc(id)}">${esc(fnName(id) || '?')}<button class="x">✕</button></span>`).join('')}</div>
        <select class="sc-add">${fnOptions('', t('assignFn'))}</select></div>
      <div class="field"><label>${esc(t('modulesLbl'))}</label><div class="muted small">${cards.map((c) => esc(c.title)).join(' · ') || '–'}</div></div></div>`);
    const patch = async (p) => { Object.assign(col, p); await api('PATCH', `/api/columns/${col.id}`, p); };
    $('.sc-name', el).onchange = async (e) => { const v = e.target.value.trim(); if (!v) return; await patch({ name: v }); await openBoard(b.id, true); };
    $('.sc-disc', el).onchange = (e) => patch({ discipline: e.target.value });
    $('.sc-add', el).onchange = async (e) => { const v = e.target.value; if (!v || ids.includes(v)) return; await patch({ function_ids: [...ids, v] }); render(); };
    $$('.fchip .x', el).forEach((x) => { x.onclick = async () => { const id = x.parentElement.dataset.id; await patch({ function_ids: ids.filter((i) => i !== id) }); render(); }; });
    grid.append(el);
  }
  $('#sAdd', panel).onclick = () => dlgColumn(null);
  $('#sOpen', panel).onclick = () => { S.view = 'system'; localStorage.setItem('sk.view', 'system'); render(); };
  const miss = leafs.filter((f) => !assigned.has(f.id) && !assigned.has(f.parent));
  if (fns.length) panel.append(h(`<p class="${miss.length ? 'warn-box' : 'ok-box'}">${miss.length ? `${esc(t('unassignedFns'))}: ${miss.map((f) => esc(f.name)).join(' · ')}` : esc(t('allAssigned'))}</p>`));
  page.append(panel);
  // interfaces
  const ifs = () => b.interfaces || (b.interfaces = []);
  const types = [['mechanical', t('ifMech')], ['electrical', t('ifElec')], ['data', t('ifData')], ['other', t('ifOther')]];
  const colSel = (v) => b.columns.map((c) => `<option value="${c.id}" ${c.id === v ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  const ip = h(`<section class="panel"><h2>${esc(t('interfaces'))}</h2><p class="hint">${esc(t('ifHint'))}</p><div class="table-wrap"><table class="req"><thead><tr>
    <th style="width:220px">${esc(t('subsystem'))}</th><th style="width:220px">${esc(t('subsystem'))}</th><th style="width:150px">${esc(t('ifType'))}</th><th>${esc(t('ifDesc'))}</th><th style="width:30px"></th></tr></thead><tbody></tbody></table></div>
    <button class="add-card" style="margin:8px 0 0">${esc(t('addIf'))}</button></section>`);
  const tb = $('tbody', ip);
  const drawIf = () => {
    tb.innerHTML = '';
    ifs().forEach((it, i) => {
      const tr = h(`<tr><td><select data-k="a">${colSel(it.a)}</select></td><td><select data-k="b">${colSel(it.b)}</select></td>
        <td><select data-k="type">${types.map(([k, l]) => `<option value="${k}" ${k === it.type ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></td>
        <td><input data-k="description" value="${esc(it.description || '')}"></td><td><button class="x">✕</button></td></tr>`);
      $$('[data-k]', tr).forEach((inp) => { inp.onchange = () => { it[inp.dataset.k] = ['a', 'b'].includes(inp.dataset.k) ? +inp.value : inp.value; saveAct('interfaces', ifs()); refreshDiagram(); }; });
      $('.x', tr).onclick = () => { ifs().splice(i, 1); saveAct('interfaces', ifs(), true); drawIf(); refreshDiagram(); };
      tb.append(tr);
    });
  };
  const refreshDiagram = () => { const old = $('.sdiag', page); if (old) old.replaceWith(structureDiagram()); };
  $('.add-card', ip).onclick = () => { const cs = b.columns.filter((c) => !c.is_overall); ifs().push({ id: uid(), a: cs[0]?.id, b: cs[1]?.id || cs[0]?.id, type: 'mechanical', description: '' }); saveAct('interfaces', ifs()); drawIf(); refreshDiagram(); };
  drawIf();
  page.append(ip);
  main.append(page);
}

function structureDiagram() {
  const b = S.board; const overall = b.columns.find((c) => c.is_overall); const subs = b.columns.filter((c) => !c.is_overall && ((c.function_ids || []).length || cardsOf(c.id).some((x) => x.kind === 'submodule')));
  const W = Math.max(680, subs.length * 220 + 40); const bw = 190; const gap = (W - subs.length * bw) / (subs.length + 1);
  const x = (i) => gap + i * (bw + gap); const yS = 130; const bh = 54;
  const colors = { mechanical: '#0f766e', electrical: '#d97706', data: '#2563eb', other: '#6b7280' };
  const idx = Object.fromEntries(subs.map((c, i) => [c.id, i]));
  const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  let arcs = '';
  (b.interfaces || []).forEach((it, k) => {
    if (!(it.a in idx) || !(it.b in idx) || it.a === it.b) return;
    const [i, j] = [idx[it.a], idx[it.b]].sort((p, q) => p - q);
    const x1 = x(i) + bw / 2; const x2 = x(j) + bw / 2; const yb = yS + bh; const dip = 30 + (j - i) * 18 + (k % 3) * 8;
    arcs += `<path d="M${x1} ${yb} C ${x1} ${yb + dip}, ${x2} ${yb + dip}, ${x2} ${yb}" fill="none" stroke="${colors[it.type] || '#6b7280'}" stroke-width="2"><title>${esc(it.description || '')}</title></path>`;
  });
  const H = yS + bh + 20 + Math.max(10, ...((b.interfaces || []).filter((it) => it.a in idx && it.b in idx).map((it) => 30 + Math.abs(idx[it.a] - idx[it.b]) * 18 + 16)));
  const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" role="img">
    ${overall ? `<rect x="${W / 2 - 150}" y="14" width="300" height="48" rx="8" class="d-overall"/><text x="${W / 2}" y="43" text-anchor="middle" class="d-t b">${esc(trunc(overall.name, 40))}</text>` : ''}
    ${subs.map((c, i) => `<line x1="${W / 2}" y1="62" x2="${x(i) + bw / 2}" y2="${yS}" class="d-line"/>`).join('')}
    ${subs.map((c, i) => `<rect x="${x(i)}" y="${yS}" width="${bw}" height="${bh}" rx="8" class="d-sub"/><text x="${x(i) + bw / 2}" y="${yS + 22}" text-anchor="middle" class="d-t b">${esc(trunc(c.name, 26))}</text><text x="${x(i) + bw / 2}" y="${yS + 40}" text-anchor="middle" class="d-t s">${esc(trunc(c.discipline || '', 24))}${(c.function_ids || []).length ? ` · ${(c.function_ids || []).length} f` : ''}</text>`).join('')}
    ${arcs}</svg>`;
  return h(`<section class="panel sdiag"><h2>${esc(t('diagram'))}</h2>${svg}
    <div class="legend">${[['mechanical', t('ifMech')], ['electrical', t('ifElec')], ['data', t('ifData')], ['other', t('ifOther')]].map(([k, l]) => `<span><i style="background:${colors[k]}"></i>${esc(l)}</span>`).join('')}</div></section>`);
}

// ---- F: customization
async function renderCustom(main) {
  const g = G(); const st = settings();
  const page = h(`<div class="page"></div>`);
  page.append(helpBox('F'));
  const p1 = h(`<section class="panel"><h2>${esc(t('customTitle'))}</h2><p class="hint">${esc(t('customLead'))}</p>
    <div class="field"><label>${esc(t('activitiesShown'))}</label><div class="acts">${['A', 'B', 'C', 'D', 'E'].map((k) => `<label class="check"><input type="checkbox" data-act="${k}" ${actOn(k) ? 'checked' : ''}> <span class="act-badge">${k}</span> ${esc(g.activities[k].title)}</label>`).join('')}</div></div>
    <div class="field"><label>${esc(t('allocation'))}</label>
      <label class="choice"><input type="radio" name="alloc" value="kanban" ${st.allocation !== 'scrumban' ? 'checked' : ''}><div><b>Kanban</b><span>${esc(t('kanbanOpt'))}</span></div></label>
      <label class="choice"><input type="radio" name="alloc" value="scrumban" ${st.allocation === 'scrumban' ? 'checked' : ''}><div><b>Scrumban</b><span>${esc(t('scrumbanOpt'))}</span></div></label></div>
    <div class="grid2"><div class="field"><label>${esc(t('sprintWeeks'))}</label><input type="number" min="1" max="8" id="cSprint" value="${+st.sprint_weeks || 2}"></div>
      <div class="field"><label>${esc(t('wipLimit'))}</label><input type="number" min="0" max="99" id="cWip" value="${+st.wip_limit || 0}"></div></div>
    <div class="field"><label>${esc(t('boardLang'))}</label><select id="cLang">${[['en', 'English'], ['de', 'Deutsch'], ['pt', 'Português (Brasil)']].map(([k, l]) => `<option value="${k}" ${k === (S.board.language || 'en') ? 'selected' : ''}>${l}</option>`).join('')}</select></div></section>`);
  const saveSt = (patch) => { const s = { ...settings(), ...patch }; saveAct('settings', s, true); };
  $$('[data-act]', p1).forEach((c) => { c.onchange = () => { saveSt({ activities: { ...settings().activities, [c.dataset.act]: c.checked } }); setTimeout(applyViews, 50); }; });
  $$('input[name=alloc]', p1).forEach((r) => { r.onchange = () => saveSt({ allocation: r.value }); });
  $('#cSprint', p1).onchange = (e) => saveSt({ sprint_weeks: Math.max(1, +e.target.value || 2) });
  $('#cWip', p1).onchange = (e) => saveSt({ wip_limit: Math.max(0, +e.target.value || 0) });
  $('#cLang', p1).onchange = async (e) => { S.board.language = e.target.value; await api('PATCH', `/api/boards/${S.board.id}`, { language: e.target.value }); toast(t('saved')); };
  page.append(p1);
  const tpls = await api('GET', '/api/templates');
  const p2 = h(`<section class="panel"><h2>${esc(t('companyTpl'))}</h2><p class="hint">${esc(t('companyTplLead'))}</p>
    <div id="tplList">${tpls.length ? tpls.map((x) => `<div class="row"><span class="grow"><b>${esc(x.name)}</b> <span class="muted">${esc(x.created_at.slice(0, 10))}</span></span><button class="x" data-id="${x.id}">✕</button></div>`).join('') : `<p class="muted">${esc(t('noTpl'))}</p>`}</div>
    <div class="inline-add"><input class="inp" id="tName" placeholder="${esc(t('tplName'))}" value="${esc(S.board.name)}"><label class="check"><input type="checkbox" id="tCards"> ${esc(t('inclCards'))}</label><button class="btn small primary" id="tGo">${esc(t('saveTpl'))}</button></div></section>`);
  $$('#tplList .x', p2).forEach((x) => { x.onclick = async () => { await api('DELETE', `/api/templates/${x.dataset.id}`); render(); }; });
  $('#tGo', p2).onclick = async () => { const n = $('#tName', p2).value.trim(); if (!n) return; await api('POST', `/api/boards/${S.board.id}/save-template`, { name: n, include_cards: $('#tCards', p2).checked }); toast(t('tplSaved')); render(); };
  page.append(p2);
  const p3 = h(`<section class="panel"><h2>${esc(t('guidelineFiles'))}</h2><p>${['en', 'de', 'pt'].map((l) => `<a class="btn small" href="/guideline/${esc(window.GUIDE[l].pdf)}" target="_blank">PDF ${l.toUpperCase()}</a>`).join(' ')}</p><p class="muted">${esc(t('wordFiles'))}</p></section>`);
  page.append(p3);
  main.append(page);
}

function applyViews() {
  const map = { ideas: 'A', project: 'B', functions: 'C', structure: 'D', system: 'E', tasks: 'E' };
  $$('#views button').forEach((b) => { const a = map[b.dataset.view]; b.hidden = !!(a && S.board && !actOn(a)); });
  if (S.board && map[S.view] && !actOn(map[S.view])) { S.view = 'guide'; }
}

// ------------------------------------------------------------------ AI view (context, assistant, MCP)
async function renderAI(main) {
  const b = S.board; const base = location.origin;
  const el = h(`<div class="page">
    <section class="panel"><h2>${esc(t('aiTitle'))}</h2><p class="hint">${esc(t('aiLead'))}</p></section>
    <div class="two">
      <section class="panel"><div class="panel-head"><h2>${esc(t('ctxTitle'))}</h2><span class="spacer"></span>
        <button class="btn small" id="cCopy">${esc(t('copy'))}</button><a class="btn small" target="_blank" href="/api/boards/${b.id}/context.md">${esc(t('openNew'))}</a></div>
        <pre class="code ctx" id="ctx">…</pre></section>
      <section class="panel"><h2>${esc(t('assistant'))}</h2>
        ${S.health.assistant ? `<div class="chat" id="chat"></div><div class="inline-add"><textarea class="inp" id="q" style="min-height:44px" placeholder="${esc(t('askPh'))}"></textarea><button class="btn primary" id="qGo">${esc(t('ask'))}</button></div>`
          : `<p class="hint">${esc(t('assistantOff'))}</p>`}
        <h2 style="margin-top:22px">${esc(t('mcpTitle'))}</h2><p class="hint">${esc(t('mcpLead'))}</p>
        <p class="lbl">Claude Code</p><pre class="code">claude mcp add --transport http system-kanban ${esc(base)}/mcp${S.health.auth ? ' \\\n  --header "Authorization: Bearer &lt;token&gt;"' : ''}</pre>
        <p class="lbl">Claude Desktop (claude_desktop_config.json)</p><pre class="code">"system-kanban": {
  "command": "python",
  "args": ["&lt;path&gt;/system-kanban/mcp_stdio.py"],
  "env": {"SK_URL": "${esc(base)}"${S.health.auth ? ', "SK_ACCESS_TOKEN": "&lt;token&gt;"' : ''}}
}</pre>
        <p class="lbl">${esc(t('mcpTools'))}</p><p class="tools">get_project_context · search_cards · get_card · list_requirements · create_card · update_card · add_iteration · move_card · add_subsystem · add_requirement · update_project_context</p>
      </section></div></div>`);
  main.append(el);
  const ctx = await fetch(`/api/boards/${b.id}/context.md`).then((r) => r.text());
  $('#ctx', el).textContent = ctx;
  $('#cCopy', el).onclick = async () => { try { await navigator.clipboard.writeText(ctx); toast(t('copied')); } catch (e) { const r = document.createRange(); r.selectNodeContents($('#ctx', el)); getSelection().removeAllRanges(); getSelection().addRange(r); } };
  if (!S.health.assistant) return;
  const chat = $('#chat', el);
  const drawChat = () => { chat.innerHTML = S.chat.map((m) => `<div class="msg ${m.role}">${m.role === 'assistant' ? mdToHtml(m.content) : esc(m.content)}</div>`).join(''); chat.scrollTop = 1e9; };
  drawChat();
  const send = async () => {
    const q = $('#q', el).value.trim(); if (!q) return;
    const history = S.chat.slice(); S.chat.push({ role: 'user', content: q }); $('#q', el).value = '';
    S.chat.push({ role: 'assistant', content: t('thinking') }); drawChat();
    try { const r = await api('POST', `/api/boards/${b.id}/assistant`, { question: q, history }); S.chat[S.chat.length - 1].content = r.answer; }
    catch (e) { S.chat[S.chat.length - 1].content = '⚠ ' + e.message; }
    drawChat();
  };
  $('#qGo', el).onclick = send;
  $('#q', el).onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
}

// ------------------------------------------------------------------ drawer (card detail)
let saveTimer = null; let pending = {};
function queueSave(id, patch, now = false) {
  Object.assign(pending, patch);
  $('#saveState') && ($('#saveState').textContent = t('saving'));
  clearTimeout(saveTimer);
  const go = async () => {
    const p = pending; pending = {};
    const card = await api('PATCH', `/api/cards/${id}`, p);
    const i = S.board.cards.findIndex((c) => c.id === id); if (i >= 0) S.board.cards[i] = card;
    if ($('#saveState')) $('#saveState').textContent = t('saved');
    refreshBoardOnly();
  };
  saveTimer = setTimeout(go, now ? 0 : 600);
}

function refreshBoardOnly() {
  const main = $('#main');
  if (!['system', 'tasks', 'docs'].includes(S.view) && main.contains(document.activeElement) && document.activeElement !== main) return;
  const scroll = [main.scrollLeft, main.scrollTop];
  main.innerHTML = '';
  renderView(main);
  [main.scrollLeft, main.scrollTop] = scroll; updateStats(); renderFilters();
}

function autosize(el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px`; }
function autosizeAll(root) { $$('textarea.auto', root).forEach(autosize); }

function closeDrawer() {
  if (Object.keys(pending).length && S.openCard) { clearTimeout(saveTimer); queueSave(S.openCard, {}, true); }
  S.openCard = null; $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); $('#scrim').hidden = true;
}

function openDrawer(id) {
  S.openCard = id;
  const c = S.board.cards.find((x) => x.id === id); if (!c) return;
  const d = $('#drawerInner');
  const kindOpts = [['element', t('element')], ['submodule', t('submodule')], ['overall', t('overallSystem')]];
  d.innerHTML = `
    <div class="d-head">
      <div class="d-top"><span class="subsys">${esc(colById(c.column_id)?.name)}</span><span>#${c.id}</span><span class="spacer"></span>
        <button class="btn small" id="dWide" title="${esc(t('widen'))}">⤢</button><button class="btn small" id="dClose">${esc(t('close'))} ✕</button></div>
      <input class="d-title" id="fTitle" value="${esc(c.title)}" maxlength="300" aria-label="${esc(t('title'))}">
    </div>
    <div class="d-body"><div class="d-cols"><div class="d-col">
      <div class="grid2">
        <div class="field"><label>${esc(t('subsystem'))}</label><select id="fCol">${S.board.columns.map((x) => `<option value="${x.id}" ${x.id === c.column_id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
        <div class="field"><label>${esc(t('kind'))}</label><select id="fKind">${kindOpts.map(([v, l]) => `<option value="${v}" ${v === c.kind ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
        <div class="field"><label>${esc(t('status'))}</label><select id="fStatus">${STATUS.map(([v, k]) => `<option value="${v}" ${v === c.status ? 'selected' : ''}>${esc(t(k))}</option>`).join('')}</select></div>
        <div class="field"><label>${esc(t('priority'))}</label><select id="fPrio">${PRIOS.map((p) => `<option value="${p}" ${p === c.priority ? 'selected' : ''}>${esc(t(p))}</option>`).join('')}</select></div>
        <div class="field"><label>${esc(t('start'))}</label><input type="date" id="fStart" value="${esc(c.start_date)}"></div>
        <div class="field"><label>${esc(t('due'))}</label><input type="date" id="fDue" value="${esc(c.due_date)}"></div>
        <div class="field"><label>${esc(t('assignees'))}</label><input id="fAss" value="${esc(c.assignees.join(', '))}" placeholder="${esc(t('assigneesHint'))}"></div>
        <div class="field"><label>${esc(t('progress'))} <span id="progVal">${c.progress}%</span></label><input type="range" min="0" max="100" step="5" id="fProg" value="${c.progress}" style="padding:0;border:0"></div>
      </div>
      <div class="field section"><label>${esc(t('tags'))}</label><div class="tag-picker" id="fTags"></div></div>
      <div class="field section"><label>${esc(t('summary'))}</label><textarea id="fSummary" class="auto" rows="1" style="min-height:40px">${esc(c.summary)}</textarea></div>

      <div class="section"><h4><span class="n">1</span>${esc(t('concept'))}<span class="hint">${esc(t('conceptHint'))}</span></h4>
        <div class="field"><textarea id="fConcept" class="auto" rows="2" style="min-height:52px">${esc(c.concept)}</textarea></div></div>
      <div class="section"><h4><span class="n">2</span>${esc(t('iterations'))}<span class="hint">${esc(t('iterationsHint'))}</span></h4>
        <div class="timeline" id="fIter"></div>
        <div class="inline-add" style="margin-top:10px"><textarea class="inp auto" id="newIter" rows="1" style="min-height:36px" placeholder="${esc(t('iterationPh'))}"></textarea><button class="btn small" id="addIter">${esc(t('addIteration'))}</button></div></div>
      </div><div class="d-col">
      <div class="section first"><h4><span class="n">3</span>${esc(t('finalVersion'))}<span class="hint">${esc(t('finalVersionHint'))}</span></h4>
        <div id="fVers"></div><button class="btn small" id="addVer">${esc(t('addVersion'))}</button></div>
      <div class="section"><h4>${esc(t('checklist'))}</h4><div id="fCheck"></div>
        <div class="inline-add"><input class="inp" id="newItem" placeholder="${esc(t('itemPh'))}"><button class="btn small" id="addItem">${esc(t('addItem'))}</button></div></div>
      <div class="section"><h4>${esc(t('attachments'))}</h4><div class="files" id="fFiles"></div>
        <label class="dropzone" id="drop">${esc(t('drop'))}<input type="file" id="fileIn" multiple hidden></label>
        <div id="fLinks" style="margin-top:10px"></div>
        <div class="inline-add"><input class="inp" id="linkLabel" placeholder="${esc(t('linkLabel'))}" style="max-width:160px"><input class="inp" id="linkUrl" placeholder="${esc(t('linkUrl'))}"><button class="btn small" id="addLink">${esc(t('addLink'))}</button></div>
        <div class="field" style="margin-top:12px"><label>${esc(t('docLink'))}</label><input id="fDoc" value="${esc(c.doc_link)}" placeholder="https://…"></div></div>
      <div class="section" id="actSec" hidden><h4>${esc(t('activity'))}</h4><div class="activity" id="fAct"></div></div>
    </div></div></div>
    <div class="d-foot"><span id="saveState" class="saved">${esc(t('saved'))}</span><span class="spacer"></span><button class="btn small danger" id="dDel">${esc(t('deleteCard'))}</button></div>`;
  const card = () => S.board.cards.find((x) => x.id === id);
  const bind = (sel, key, conv = (v) => v, ev = 'input') => $(sel, d).addEventListener(ev, (e) => queueSave(id, { [key]: conv(e.target.value) }));
  bind('#fTitle', 'title', (v) => v.trim() || c.title);
  bind('#fKind', 'kind', undefined, 'change');
  bind('#fPrio', 'priority', undefined, 'change');
  bind('#fStart', 'start_date', undefined, 'change');
  bind('#fDue', 'due_date', undefined, 'change');
  bind('#fAss', 'assignees', (v) => v.split(',').map((x) => x.trim()).filter(Boolean));
  bind('#fSummary', 'summary'); bind('#fConcept', 'concept'); bind('#fDoc', 'doc_link');
  $('#fStatus', d).addEventListener('change', (e) => { const p = { status: e.target.value }; if (p.status === 'completed') { p.progress = 100; $('#fProg', d).value = 100; $('#progVal', d).textContent = '100%'; } queueSave(id, p); });
  $('#fProg', d).addEventListener('input', (e) => { $('#progVal', d).textContent = `${e.target.value}%`; queueSave(id, { progress: +e.target.value }); });
  $('#fCol', d).addEventListener('change', async (e) => {
    await api('POST', `/api/cards/${id}/move`, { column_id: +e.target.value, position: 9999 });
    await openBoard(S.board.id, true); openDrawer(id);
  });
  $('#dClose', d).onclick = closeDrawer;
  $('#dDel', d).onclick = async () => { if (!confirm(t('confirmDeleteCard'))) return; await api('DELETE', `/api/cards/${id}`); closeDrawer(); openBoard(S.board.id); };

  // tags
  const drawTags = () => {
    const box = $('#fTags', d); box.innerHTML = '';
    for (const tg of S.board.tags) {
      const on = card().tags.includes(tg.id);
      const chip = h(`<button class="chip${on ? ' on' : ''}" style="--c:${esc(tg.color)}" title="${esc(tg.description)}"><span class="dot" style="background:${esc(tg.color)}"></span>${esc(tg.name)}</button>`);
      chip.onclick = () => { const cur = card().tags; card().tags = on ? cur.filter((x) => x !== tg.id) : [...cur, tg.id]; drawTags(); queueSave(id, { tags: card().tags }, true); };
      box.append(chip);
    }
  };
  // iterations
  const drawIter = () => {
    const box = $('#fIter', d); box.innerHTML = '';
    card().iterations.forEach((it, i) => {
      const el = h(`<div class="tl-item"><div class="tl-meta"><input type="date" class="inp" value="${esc(it.date)}" style="width:150px;padding:2px 6px"><span>${esc(it.author || '')}</span><button class="x" title="${esc(t('del'))}">✕</button></div><div class="tl-text" contenteditable="true">${esc(it.text)}</div></div>`);
      $('input', el).onchange = (e) => { card().iterations[i].date = e.target.value; queueSave(id, { iterations: card().iterations }); };
      $('.tl-text', el).oninput = (e) => { card().iterations[i].text = e.target.innerText; queueSave(id, { iterations: card().iterations }); };
      $('.x', el).onclick = () => { card().iterations.splice(i, 1); drawIter(); queueSave(id, { iterations: card().iterations }, true); };
      box.append(el);
    });
    if (!card().iterations.length) box.style.borderLeft = '0';
    else box.style.borderLeft = '';
  };
  $('#addIter', d).onclick = () => {
    const v = $('#newIter', d).value.trim(); if (!v) return;
    card().iterations.push({ date: today(), author: S.user, text: v }); $('#newIter', d).value = '';
    drawIter(); queueSave(id, { iterations: card().iterations }, true);
  };
  // versions
  const drawVers = () => {
    const box = $('#fVers', d); box.innerHTML = '';
    card().versions.forEach((v, i) => {
      const el = h(`<div class="version"><div class="vhead"><b>${esc(t('versionWord'))}</b><input class="inp" value="${esc(v.version)}"><input type="date" class="inp" value="${esc(v.date || '')}" style="width:150px"><span class="spacer"></span><button class="btn small" title="${esc(t('del'))}">✕</button></div><textarea class="inp auto" rows="2" style="min-height:52px">${esc(v.text)}</textarea></div>`);
      const [ver, dt] = $$('input', el);
      ver.oninput = (e) => { card().versions[i].version = e.target.value; queueSave(id, { versions: card().versions }); };
      dt.onchange = (e) => { card().versions[i].date = e.target.value; queueSave(id, { versions: card().versions }); };
      $('textarea', el).oninput = (e) => { card().versions[i].text = e.target.value; queueSave(id, { versions: card().versions }); };
      $('button', el).onclick = () => { card().versions.splice(i, 1); drawVers(); queueSave(id, { versions: card().versions }, true); };
      box.append(el);
    });
    requestAnimationFrame(() => autosizeAll(box));
  };
  $('#addVer', d).onclick = () => {
    const vs = card().versions; const last = vs.length ? vs[vs.length - 1].version : '';
    const next = !last ? '1.0' : (/^\d+\.\d+$/.test(last) ? `${last.split('.')[0]}.${+last.split('.')[1] + 1}` : '');
    vs.push({ version: next, date: today(), text: '' }); drawVers(); queueSave(id, { versions: vs }, true);
  };
  // checklist
  const drawCheck = () => {
    const box = $('#fCheck', d); box.innerHTML = '';
    card().checklist.forEach((it, i) => {
      const el = h(`<div class="row${it.done ? ' done' : ''}"><input type="checkbox" ${it.done ? 'checked' : ''}><span class="grow" contenteditable="true">${esc(it.text)}</span><button class="x">✕</button></div>`);
      $('input', el).onchange = (e) => { card().checklist[i].done = e.target.checked; drawCheck(); queueSave(id, { checklist: card().checklist }, true); };
      $('.grow', el).oninput = (e) => { card().checklist[i].text = e.target.innerText; queueSave(id, { checklist: card().checklist }); };
      $('.x', el).onclick = () => { card().checklist.splice(i, 1); drawCheck(); queueSave(id, { checklist: card().checklist }, true); };
      box.append(el);
    });
  };
  const addItem = () => { const v = $('#newItem', d).value.trim(); if (!v) return; card().checklist.push({ text: v, done: false }); $('#newItem', d).value = ''; drawCheck(); queueSave(id, { checklist: card().checklist }, true); };
  $('#addItem', d).onclick = addItem; $('#newItem', d).onkeydown = (e) => { if (e.key === 'Enter') addItem(); };
  // files & links
  const drawFiles = () => {
    const box = $('#fFiles', d); box.innerHTML = '';
    for (const a of card().attachments) {
      const isImg = a.mime.startsWith('image/');
      const ext = (a.filename.split('.').pop() || '').slice(0, 5).toUpperCase();
      const el = h(`<div class="file">${isImg ? `<img src="/api/attachments/${a.id}?inline=true" alt="">` : `<div class="ext">${esc(ext)}</div>`}<a href="/api/attachments/${a.id}" title="${esc(a.filename)}">${esc(a.filename)}</a><button class="x" title="${esc(t('del'))}">✕</button></div>`);
      $('.x', el).onclick = async () => { await api('DELETE', `/api/attachments/${a.id}`); card().attachments = card().attachments.filter((x) => x.id !== a.id); drawFiles(); refreshBoardOnly(); };
      box.append(el);
    }
    const lb = $('#fLinks', d); lb.innerHTML = '';
    card().links.forEach((l, i) => {
      const el = h(`<div class="row"><span class="grow"><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label || l.url)}</a></span><button class="x">✕</button></div>`);
      $('.x', el).onclick = () => { card().links.splice(i, 1); drawFiles(); queueSave(id, { links: card().links }, true); };
      lb.append(el);
    });
  };
  const upload = async (files) => {
    for (const f of files) {
      const fd = new FormData(); fd.append('file', f);
      try { const a = await api('POST', `/api/cards/${id}/attachments`, fd, true); card().attachments.push(a); } catch (e) { toast(t('filesTooLarge'), true); }
    }
    drawFiles(); refreshBoardOnly();
  };
  const dz = $('#drop', d);
  $('#fileIn', d).onchange = (e) => upload(e.target.files);
  dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('hover'); };
  dz.ondragleave = () => dz.classList.remove('hover');
  dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove('hover'); upload(e.dataTransfer.files); };
  $('#addLink', d).onclick = () => {
    const url = $('#linkUrl', d).value.trim(); if (!/^https?:\/\//.test(url) && !/^file:/.test(url) && !/^\\\\/.test(url)) return;
    card().links.push({ label: $('#linkLabel', d).value.trim(), url }); $('#linkUrl', d).value = ''; $('#linkLabel', d).value = '';
    drawFiles(); queueSave(id, { links: card().links }, true);
  };
  // activity
  api('GET', `/api/boards/${S.board.id}/activity?card_id=${id}&limit=30`).then((rows) => {
    $('#actSec', d).hidden = !rows.length;
    $('#fAct', d).innerHTML = rows.map((r) => `<div>${esc(r.at.slice(0, 16).replace('T', ' '))} · ${esc(r.actor || '–')} · ${esc(r.action)} ${esc(r.detail)}</div>`).join('');
  });
  drawTags(); drawIter(); drawVers(); drawCheck(); drawFiles();
  const dr = $('#drawer');
  dr.classList.toggle('wide', localStorage.getItem('sk.wide') === '1');
  $('#dWide', d).onclick = () => { dr.classList.toggle('wide'); localStorage.setItem('sk.wide', dr.classList.contains('wide') ? '1' : '0'); setTimeout(() => autosizeAll(d), 220); };
  d.addEventListener('input', (e) => { if (e.target.matches('textarea.auto')) autosize(e.target); });
  requestAnimationFrame(() => autosizeAll(d)); setTimeout(() => autosizeAll(d), 260);
  $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#scrim').hidden = false;
}

// ------------------------------------------------------------------ dialogs
function dialog(html, onMount) {
  $('#dialog').innerHTML = html; $('#dialogWrap').hidden = false;
  const close = () => { $('#dialogWrap').hidden = true; };
  $$('[data-close]', $('#dialog')).forEach((b) => { b.onclick = close; });
  onMount?.($('#dialog'), close);
  const f = $('#dialog input, #dialog textarea'); f && f.focus();
}

function dlgNewBoard() {
  dialog(`<h2>${esc(t('newBoard'))}</h2><p class="lead">${esc(t('newBoardSub'))}</p>
    <div class="field"><label>${esc(t('boardName'))}</label><input id="nbName" placeholder="${esc(t('boardNamePh'))}" maxlength="200"></div>
    <div class="field"><label>${esc(t('template'))}</label>
      <label class="choice"><input type="radio" name="tpl" value="guideline" checked><div><b>${esc(t('tplGuideline'))}</b><span>${esc(t('tplGuidelineSub'))}</span></div></label>
      <label class="choice"><input type="radio" name="tpl" value="empty"><div><b>${esc(t('tplEmpty'))}</b><span>${esc(t('tplEmptySub'))}</span></div></label><div id="nbTpls"></div></div>
    <div class="field"><label>${esc(t('subsystems'))}</label><textarea id="nbSubs" placeholder="${esc(t('subsystemsHint'))}"></textarea></div>
    <div class="field"><label>${esc(t('description'))}</label><input id="nbDesc"></div>
    <div class="field"><label>${esc(t('language'))}</label><select id="nbLang">${[['en', 'English'], ['de', 'Deutsch'], ['pt', 'Português (Brasil)']].map(([k, l]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="actions"><button class="btn" data-close>${esc(t('cancel'))}</button><button class="btn primary" id="nbGo">${esc(t('create'))}</button></div>`,
  (dl, close) => {
    api('GET', '/api/templates').then((tpls) => {
      $('#nbTpls', dl).innerHTML = tpls.map((x) => `<label class="choice"><input type="radio" name="tpl" value="company:${x.id}"><div><b>${esc(t('companyTemplate'))}: ${esc(x.name)}</b><span>${esc(x.description || '')}</span></div></label>`).join('');
    });
    $('#nbGo', dl).onclick = async () => {
      const name = $('#nbName', dl).value.trim(); if (!name) { $('#nbName', dl).focus(); return; }
      const b = await api('POST', '/api/boards', { name, description: $('#nbDesc', dl).value, template: $('input[name=tpl]:checked', dl).value,
        subsystems: $('#nbSubs', dl).value.split('\n').map((s) => s.trim()).filter(Boolean), language: $('#nbLang', dl).value });
      close(); toast(t('created')); await loadBoards(); openBoard(b.id);
    };
  });
}

function dlgColumn(col) {
  dialog(`<h2>${esc(col ? t('renameColumn') : t('addColumn').replace('+ ', ''))}</h2>
    <div class="field"><label>${esc(t('columnName'))}</label><input id="cName" value="${esc(col?.name || '')}" maxlength="200"></div>
    <div class="field"><label>${esc(t('description'))}</label><input id="cDesc" value="${esc(col?.description || '')}"></div>
    <div class="actions"><button class="btn" data-close>${esc(t('cancel'))}</button><button class="btn primary" id="cGo">${esc(col ? t('save') : t('create'))}</button></div>`,
  (dl, close) => {
    const go = async () => {
      const name = $('#cName', dl).value.trim(); if (!name) return;
      if (col) await api('PATCH', `/api/columns/${col.id}`, { name, description: $('#cDesc', dl).value });
      else await api('POST', `/api/boards/${S.board.id}/columns`, { name, description: $('#cDesc', dl).value });
      close(); await openBoard(S.board.id, true);
      if (!col) $('#main').scrollLeft = 1e6;
    };
    $('#cGo', dl).onclick = go; $('#cName', dl).onkeydown = (e) => { if (e.key === 'Enter') go(); };
  });
}

function dlgImport() {
  dialog(`<h2>${esc(t('importBoard'))}</h2><p class="lead">${esc(t('importLead2'))}</p>
    <input type="file" id="impFile" accept="application/json,.json,application/zip,.zip">
    <div class="actions"><button class="btn" data-close>${esc(t('cancel'))}</button></div>`,
  (dl, close) => {
    $('#impFile', dl).onchange = async (e) => {
      const file = e.target.files[0];
      if (/\.zip$/i.test(file.name)) {
        const fd = new FormData(); fd.append('file', file);
        const b = await api('POST', '/api/import/zip', fd, true); close(); toast(t('importDone')); await loadBoards(); openBoard(b.id); return;
      }
      const txt = await file.text();
      let data; try { data = JSON.parse(txt); } catch (err) { toast('JSON?', true); return; }
      const b = await api('POST', '/api/import', data); close(); toast(t('importDone')); await loadBoards(); openBoard(b.id);
    };
  });
}

function dlgUser() {
  dialog(`<h2>${esc(t('yourName'))}</h2><p class="lead">${esc(t('yourNameLead'))}</p>
    <div class="field"><input id="uName" value="${esc(S.user)}" maxlength="80"></div>
    <div class="actions"><button class="btn" data-close>${esc(t('cancel'))}</button><button class="btn primary" id="uGo">${esc(t('save'))}</button></div>`,
  (dl, close) => {
    const go = () => { S.user = $('#uName', dl).value.trim(); localStorage.setItem('sk.user', S.user); close(); applyI18n(); };
    $('#uGo', dl).onclick = go; $('#uName', dl).onkeydown = (e) => { if (e.key === 'Enter') go(); };
  });
}

function dlgTags() {
  const rows = () => S.board.tags.map((tg) => `<div class="tag-row" data-id="${tg.id}"><input type="color" value="${esc(tg.color)}"><input class="inp" value="${esc(tg.name)}"><input class="inp" value="${esc(tg.description)}"><button class="btn small" title="${esc(t('del'))}">✕</button></div>`).join('');
  dialog(`<h2>${esc(t('manageTags'))}</h2><p class="lead">${esc(t('tagsLead'))}</p><div id="tagRows">${rows()}</div>
    <div class="inline-add"><input class="inp" id="ntName" placeholder="${esc(t('newTag'))}"><button class="btn small" id="ntGo">${esc(t('addItem'))}</button></div>
    <div class="actions"><button class="btn primary" data-close>${esc(t('close'))}</button></div>`,
  (dl) => {
    const wire = () => $$('.tag-row', dl).forEach((r) => {
      const id = +r.dataset.id; const [col, nm, ds] = $$('input', r);
      const save = async () => { await api('PATCH', `/api/tags/${id}`, { color: col.value, name: nm.value.trim() || 'Tag', description: ds.value }); await openBoard(S.board.id, true); };
      col.onchange = save; nm.onchange = save; ds.onchange = save;
      $('button', r).onclick = async () => { await api('DELETE', `/api/tags/${id}`); await openBoard(S.board.id, true); $('#tagRows', dl).innerHTML = rows(); wire(); };
    });
    wire();
    $('#ntGo', dl).onclick = async () => {
      const n = $('#ntName', dl).value.trim(); if (!n) return;
      await api('POST', `/api/boards/${S.board.id}/tags`, { name: n, color: colorFor(n).replace(/hsl\((\d+) 55% 45%\)/, (m, hue) => hslHex(+hue)) });
      await openBoard(S.board.id, true); $('#tagRows', dl).innerHTML = rows(); wire(); $('#ntName', dl).value = '';
    };
  });
}
function hslHex(hue) { const s = 0.55, l = 0.45; const k = (n) => (n + hue / 30) % 12; const a = s * Math.min(l, 1 - l); const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, '0'); return `#${f(0)}${f(8)}${f(4)}`; }

async function dlgIntegration() {
  const hooks = await api('GET', `/api/boards/${S.board.id}/webhooks`);
  const base = location.origin; const bid = S.board.id;
  dialog(`<h2>${esc(t('integration'))}</h2><p class="lead">${esc(t('apiLead'))}</p>
    <p><a href="/api/docs" target="_blank">${esc(t('apiDocs'))} →</a></p>
    <p><a href="/api/boards/${bid}/context.md" target="_blank">${esc(t('aiContext'))} →</a></p>
    <pre class="code">curl ${esc(base)}/api/boards/${bid}
curl ${esc(base)}/api/boards/${bid}/context.md
curl -X POST ${esc(base)}/api/boards/${bid}/cards -H "Content-Type: application/json" \\
     -d '{"column_id": ${S.board.columns[1]?.id || S.board.columns[0].id}, "title": "New element"}'</pre>
    <h3 style="margin-top:18px">${esc(t('webhooks'))}</h3><p class="muted">${esc(t('webhookLead'))}</p>
    <div id="hookList">${hooks.map((w) => `<div class="row"><span class="grow code">${esc(w.url)}</span><button class="x" data-id="${w.id}">✕</button></div>`).join('')}</div>
    <div class="inline-add"><input class="inp" id="whUrl" placeholder="https://…"><input class="inp" id="whSec" placeholder="${esc(t('secretPh'))}" style="max-width:200px"><button class="btn small" id="whGo">${esc(t('addWebhook'))}</button></div>
    <div class="actions"><button class="btn primary" data-close>${esc(t('close'))}</button></div>`,
  (dl, close) => {
    $$('#hookList .x', dl).forEach((b) => { b.onclick = async () => { await api('DELETE', `/api/webhooks/${b.dataset.id}`); close(); dlgIntegration(); }; });
    $('#whGo', dl).onclick = async () => { await api('POST', `/api/boards/${bid}/webhooks`, { url: $('#whUrl', dl).value.trim(), secret: $('#whSec', dl).value }); close(); dlgIntegration(); };
  });
}

function dlgBoard() {
  const b = S.board;
  dialog(`<h2>${esc(t('boardSettings'))}</h2>
    <div class="field"><label>${esc(t('boardName'))}</label><input id="bName" value="${esc(b.name)}"></div>
    <div class="field"><label>${esc(t('description'))}</label><textarea id="bDesc">${esc(b.description)}</textarea></div>
    <div class="field"><label>${esc(t('docLinkBoard'))}</label><input id="bDoc" value="${esc(b.doc_link)}" placeholder="https://…"></div>
    <div class="field"><label>${esc(t('storage'))}</label><p class="muted" id="bStore" style="margin:0">…</p></div>
    <div class="actions"><button class="btn danger" id="bDel" style="margin-right:auto">${esc(t('deleteBoard'))}</button><button class="btn" data-close>${esc(t('cancel'))}</button><button class="btn primary" id="bGo">${esc(t('save'))}</button></div>`,
  (dl, close) => {
    api('GET', '/api/storage').then((st) => {
      const mb = (x) => `${(x / 1048576).toFixed(1)} MB`;
      $('#bStore', dl).innerHTML = `${esc(t('storageLead'))}<br><code>${esc(st.data_dir)}</code><br>${st.upload_files} ${esc(t('attachments').split(' ')[0])} · ${mb(st.upload_bytes)} · DB ${mb(st.database_bytes)}`;
    });
    $('#bGo', dl).onclick = async () => { await api('PATCH', `/api/boards/${b.id}`, { name: $('#bName', dl).value.trim() || b.name, description: $('#bDesc', dl).value, doc_link: $('#bDoc', dl).value.trim() }); close(); await loadBoards(); openBoard(b.id, true); };
    $('#bDel', dl).onclick = async () => { if (!confirm(t('confirmDeleteBoard'))) return; await api('DELETE', `/api/boards/${b.id}`); close(); localStorage.removeItem('sk.board'); S.board = null; history.replaceState(null, '', '/'); await loadBoards(); render(); };
  });
}

// ------------------------------------------------------------------ top bar
function boardMenu() {
  const m = $('#boardMenu');
  m.innerHTML = `<div class="label">${esc(t('yourBoards'))}</div>` + S.boards.map((b) => `<button data-id="${b.id}">${esc(b.name)}<span class="sub">${b.card_count}</span></button>`).join('') +
    `<div class="sep"></div><button data-a="new">${esc(t('newBoardMenu'))}</button><button data-a="import">${esc(t('importMenu'))}</button>`;
  m.hidden = !m.hidden;
}
$('#boardPickerBtn').onclick = async (e) => { e.stopPropagation(); await loadBoards(); boardMenu(); };
$('#boardMenu').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return; $('#boardMenu').hidden = true;
  if (b.dataset.id) openBoard(+b.dataset.id); else if (b.dataset.a === 'new') dlgNewBoard(); else dlgImport();
};
$('#moreBtn').onclick = (e) => {
  e.stopPropagation(); const m = $('#moreMenu');
  const id = S.board?.id;
  m.innerHTML = (S.board ? `<div class="label">Export</div>
    <a href="/api/boards/${id}/documentation.md">${esc(t('exportMd'))}</a><a href="/api/boards/${id}/documentation.html" target="_blank">${esc(t('exportHtml'))}</a>
    <a href="/api/boards/${id}/export.csv">${esc(t('exportCsv'))}</a><a href="/api/boards/${id}/export.json">${esc(t('exportJson'))}</a><a href="/api/boards/${id}/backup.zip">${esc(t('backupZip'))}</a><div class="sep"></div>
    <button data-a="tags">${esc(t('manageTags'))}</button><button data-a="int">${esc(t('integration'))}</button><button data-a="board">${esc(t('boardSettings'))}</button><div class="sep"></div>` : '') +
    `<button data-a="new">${esc(t('newBoardMenu'))}</button><button data-a="import">${esc(t('importMenu'))}</button><a href="/api/docs" target="_blank">REST API</a>`;
  m.hidden = !m.hidden;
};
$('#moreMenu').onclick = (e) => {
  const a = e.target.closest('[data-a]')?.dataset.a; $('#moreMenu').hidden = true;
  ({ tags: dlgTags, int: dlgIntegration, board: dlgBoard, new: dlgNewBoard, import: dlgImport })[a]?.();
};
document.addEventListener('click', (e) => { if (!e.target.closest('.board-picker')) { $('#boardMenu').hidden = true; $('#moreMenu').hidden = true; } });
$('#views').onclick = (e) => { const v = e.target.closest('button')?.dataset.view; if (!v) return; S.view = v; localStorage.setItem('sk.view', v); render(); };
$('#search').oninput = (e) => { S.filters.q = e.target.value; refreshBoardOnly(); };
$('#assigneeFilter').onchange = (e) => { S.filters.assignee = e.target.value; refreshBoardOnly(); };
$('#hideRejected').onchange = (e) => { S.filters.hideRejected = e.target.checked; refreshBoardOnly(); };
$('#clearFilters').onclick = () => { S.filters = { tags: new Set(), assignee: '', q: '', hideRejected: false }; $('#search').value = ''; render(); };
$('#langBtn').onclick = () => { lang = { en: 'de', de: 'pt', pt: 'en' }[lang] || 'en'; localStorage.setItem('sk.lang', lang); render(); if (S.openCard) openDrawer(S.openCard); };
$('#userBtn').onclick = dlgUser;
$('#scrim').onclick = closeDrawer;
$('#dialogWrap').addEventListener('mousedown', (e) => { if (e.target.id === 'dialogWrap') $('#dialogWrap').hidden = true; });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (!$('#dialogWrap').hidden) $('#dialogWrap').hidden = true; else closeDrawer(); }
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) { e.preventDefault(); $('#search').focus(); }
});

// ------------------------------------------------------------------ live refresh (several users)
setInterval(async () => {
  if (!S.board || document.hidden || S.drag || Object.keys(pending).length) return;
  const active = document.activeElement; if (active && $('#drawer').contains(active) && active !== document.body) return;
  try {
    const b = await fetch(`/api/boards/${S.board.id}`).then((r) => (r.ok ? r.json() : null));
    if (b && b.updated_at !== S.board.updated_at) { S.board = b; refreshBoardOnly(); if (S.openCard && b.cards.some((c) => c.id === S.openCard)) openDrawer(S.openCard); }
  } catch (e) { /* offline */ }
}, 10000);

// ------------------------------------------------------------------ start
(async () => {
  applyI18n();
  try { S.health = await fetch('/api/health').then((r) => r.json()); } catch (e) { /* */ }
  await loadBoards();
  const id = currentBoardId();
  if (id && S.boards.some((b) => b.id === id)) await openBoard(id); else render();
  if (!S.user && S.boards.length) setTimeout(dlgUser, 400);
})();
})();
