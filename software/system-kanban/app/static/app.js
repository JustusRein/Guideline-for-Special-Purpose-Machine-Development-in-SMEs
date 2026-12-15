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
    importBoard: 'Import', importBoardSub: 'Load a board from a System-Kanban JSON export or ZIP backup (e.g. the example in examples/).',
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
    apiLead: 'System-Kanban can be integrated into other systems through its REST API, webhooks, and exports.',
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
    importBoard: 'Importieren', importBoardSub: 'Ein Board aus einem System-Kanban-JSON-Export oder einer ZIP-Sicherung laden (z. B. das Beispiel in examples/).',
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
    apiLead: 'System-Kanban lässt sich über REST-API, Webhooks und Exporte in andere Systeme einbinden.',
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
};
// English is the default; German can be selected with the language button (stored per browser)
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
  $$('#views button').forEach((b) => b.classList.toggle('active', b.dataset.view === S.view));
  $('#views').hidden = !S.board;
  $('#filterbar').hidden = !S.board || !['system', 'tasks'].includes(S.view);
  const main = $('#main');
  main.innerHTML = '';
  if (!S.board) return renderWelcome(main);
  renderFilters();
  if (S.view === 'tasks') renderTasks(main);
  else if (S.view === 'docs') renderDocs(main);
  else if (S.view === 'project') renderProject(main);
  else if (S.view === 'ai') renderAI(main);
  else renderSystem(main);
  updateStats();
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
      const b = await api('POST', '/api/boards', { name: 'Enclosure for AM test cell', template: 'example', language: 'en' });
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
  main.append(bar);
  const board = h(`<div class="board"></div>`);
  const flowTags = ['on_hold', 'testing', 'waiting_approval'].map(tagKey).filter(Boolean).map((x) => x.id);
  for (const col of FLOW) {
    if (col.tag && !tagKey(col.tag)) continue;
    const cards = pool.filter((c) => flowOf(c) === col.key).sort((a, b) => PRIOS.indexOf(b.priority) - PRIOS.indexOf(a.priority) || (a.due_date || '9').localeCompare(b.due_date || '9'));
    const colEl = h(`<section class="column"><div class="col-head" style="cursor:default"><span class="bar"></span><h3>${esc(t(col.label))}</h3><span class="count">${cards.length}</span></div><div class="cards"></div></section>`);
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
let boardTimer = null;
function saveBoardField(field, value) {
  S.board[field] = value;
  clearTimeout(boardTimer);
  boardTimer = setTimeout(async () => { const b = await api('PATCH', `/api/boards/${S.board.id}`, { [field]: value }); S.board.updated_at = b.updated_at; }, 600);
}

function renderProject(main) {
  const b = S.board;
  const el = h(`<div class="page">
    <section class="panel"><h2>${esc(t('taskDef'))}</h2><p class="hint">${esc(t('taskDefHint'))}</p>
      <textarea class="inp big" id="pTask" placeholder="${esc(t('taskDefPh'))}">${esc(b.task_definition || '')}</textarea></section>
    <section class="panel"><h2>${esc(t('reqs'))}</h2><p class="hint">${esc(t('reqsHint'))}</p><div id="reqs"></div></section>
    <section class="panel"><h2>${esc(t('notes'))}</h2><p class="hint">${esc(t('notesHint'))}</p>
      <textarea class="inp big" id="pNotes">${esc(b.context_notes || '')}</textarea></section>
  </div>`);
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
  if (['project', 'ai'].includes(S.view) && main.contains(document.activeElement) && document.activeElement !== main) return;
  const scroll = [main.scrollLeft, main.scrollTop];
  main.innerHTML = '';
  if (S.view === 'tasks') renderTasks(main); else if (S.view === 'docs') renderDocs(main);
  else if (S.view === 'project') renderProject(main);
  else if (S.view === 'ai') renderAI(main); else renderSystem(main);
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
      const el = h(`<div class="version"><div class="vhead"><b>Version</b><input class="inp" value="${esc(v.version)}"><input type="date" class="inp" value="${esc(v.date || '')}" style="width:150px"><span class="spacer"></span><button class="btn small" title="${esc(t('del'))}">✕</button></div><textarea class="inp auto" rows="2" style="min-height:52px">${esc(v.text)}</textarea></div>`);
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
      <label class="choice"><input type="radio" name="tpl" value="empty"><div><b>${esc(t('tplEmpty'))}</b><span>${esc(t('tplEmptySub'))}</span></div></label></div>
    <div class="field"><label>${esc(t('subsystems'))}</label><textarea id="nbSubs" placeholder="${esc(t('subsystemsHint'))}"></textarea></div>
    <div class="field"><label>${esc(t('description'))}</label><input id="nbDesc"></div>
    <div class="field"><label>${esc(t('language'))}</label><select id="nbLang"><option value="en" selected>English</option><option value="de">Deutsch</option></select></div>
    <div class="actions"><button class="btn" data-close>${esc(t('cancel'))}</button><button class="btn primary" id="nbGo">${esc(t('create'))}</button></div>`,
  (dl, close) => {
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
$('#langBtn').onclick = () => { lang = lang === 'en' ? 'de' : 'en'; localStorage.setItem('sk.lang', lang); render(); if (S.openCard) openDrawer(S.openCard); };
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
