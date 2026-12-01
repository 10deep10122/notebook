(() => {
  'use strict';

  const STORAGE_KEY = 'nordnote.state.v1';
  const SESSION_USER_KEY = 'nordnote.currentUser';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const now = () => new Date().toISOString();
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  const seedState = {
    meta: { version: 1, updatedAt: now() },
    users: [
      { id: 'u-admin', name: 'Noah Admin', username: 'admin', role: 'admin', avatar: 'NA', color: '#c7f36b' },
      { id: 'u-alex', name: 'Alex Holm', username: 'alex', role: 'user', avatar: 'AH', color: '#b7d0ff' },
      { id: 'u-sofie', name: 'Sofie Lund', username: 'sofie', role: 'user', avatar: 'SL', color: '#f3b2bb' },
      { id: 'u-mikkel', name: 'Mikkel Bæk', username: 'mikkel', role: 'user', avatar: 'MB', color: '#ffd094' },
      { id: 'u-aya', name: 'Aya Noor', username: 'aya', role: 'user', avatar: 'AN', color: '#c6b7ff' }
    ],
    accessCodes: [
      { code: 'ADMIN-2026', userId: 'u-admin', createdAt: now(), active: true },
      { code: 'NORD-2026', userId: 'u-alex', createdAt: now(), active: true }
    ],
    notebooks: [
      { id: 'n-study', ownerId: 'u-alex', name: 'Studie', color: '#c7f36b', sections: [{ id: 's-ideas', name: 'Idéer', color: '#c7f36b' }, { id: 's-notes', name: 'Noter', color: '#70a7ff' }, { id: 's-project', name: 'Projekt', color: '#a58af8' }] },
      { id: 'n-personal', ownerId: 'u-alex', name: 'Personligt', color: '#f6a96b', sections: [{ id: 's-journal', name: 'Journal', color: '#f6a96b' }, { id: 's-goals', name: 'Mål', color: '#f3b2bb' }] },
      { id: 'n-work', ownerId: 'u-alex', name: 'Sideprojekt', color: '#70a7ff', sections: [{ id: 's-build', name: 'Byg', color: '#70a7ff' }, { id: 's-launch', name: 'Lancering', color: '#c7f36b' }] },
      { id: 'n-sofie', ownerId: 'u-sofie', name: 'Designjournal', color: '#f3b2bb', sections: [{ id: 's-sofie', name: 'Delte noter', color: '#f3b2bb' }] },
      { id: 'n-mikkel', ownerId: 'u-mikkel', name: 'Læseliste', color: '#ffd094', sections: [{ id: 's-mikkel', name: 'Opsamling', color: '#ffd094' }] },
      { id: 'n-aya', ownerId: 'u-aya', name: 'Hverdagslab', color: '#c6b7ff', sections: [{ id: 's-aya', name: 'Eksperimenter', color: '#c6b7ff' }] }
    ],
    pages: [
      { id: 'p-vision', notebookId: 'n-study', sectionId: 's-ideas', authorId: 'u-alex', title: 'Vision for forårsprojektet', content: '<p>Vi vil skabe et digitalt rum, der føles roligt nok til fordybelse og levende nok til samarbejde.</p><h2>Den enkle idé</h2><p>Noter skal ikke ende som isolerede dokumenter. De skal kunne forbindes, deles og bruges som kontekst, når vi tænker sammen med AI.</p><blockquote>Et godt notesprogram husker ikke bare ordene — det hjælper dig med at se mønstrene.</blockquote><h2>Næste skridt</h2><div class="task-line"><input type="checkbox" checked> Skitsér den første brugerrejse</div><div class="task-line"><input type="checkbox"> Tal med tre studiekammerater</div><div class="task-line"><input type="checkbox"> Byg en klikbar prototype</div>', tags: ['projekt', 'vision', 'forår'], favorite: true, public: false, collaborators: ['u-sofie', 'u-mikkel'], createdAt: '2026-11-18T10:20:00.000Z', updatedAt: '2026-12-01T08:42:00.000Z', deleted: false },
      { id: 'p-research', notebookId: 'n-study', sectionId: 's-ideas', authorId: 'u-alex', title: 'Research: digitale vaner', content: '<p>Hvordan bruger vi faktisk vores noter efter den første uge? Fokusér på genfinding, deling og de små ritualer omkring et projekt.</p><h2>Spørgsmål</h2><ul><li>Hvornår går en note fra kladde til viden?</li><li>Hvad gør deling tryg?</li><li>Hvornår hjælper AI, og hvornår forstyrrer den?</li></ul>', tags: ['research', 'interviews'], favorite: false, public: true, collaborators: [], createdAt: '2026-11-26T14:00:00.000Z', updatedAt: '2026-11-30T16:12:00.000Z', deleted: false },
      { id: 'p-reading', notebookId: 'n-study', sectionId: 's-notes', authorId: 'u-alex', title: 'Læsenoter · designpsykologi', content: '<p>Gode standardvalg reducerer beslutningstræthed. Grænsefladen bør gøre den sandsynlige næste handling tydelig uden at låse brugeren fast.</p>', tags: ['læsning'], favorite: false, public: false, collaborators: [], createdAt: '2026-11-22T09:00:00.000Z', updatedAt: '2026-11-28T12:05:00.000Z', deleted: false },
      { id: 'p-week', notebookId: 'n-personal', sectionId: 's-journal', authorId: 'u-alex', title: 'Ugens refleksion', content: '<p>Den bedste arbejdsdag var onsdag, fordi jeg begyndte med én tydelig opgave og holdt notifikationerne væk.</p>', tags: ['journal'], favorite: false, public: false, collaborators: [], createdAt: '2026-11-29T18:00:00.000Z', updatedAt: '2026-11-29T18:20:00.000Z', deleted: false },
      { id: 'p-sofie-public', notebookId: 'n-sofie', sectionId: 's-sofie', authorId: 'u-sofie', title: 'Fem principper for roligt design', content: '<p>Roligt design handler ikke om at fjerne alt. Det handler om at give hvert element en tydelig rolle.</p><h2>Mine fem principper</h2><ul><li>Brug kontrast med omtanke</li><li>Vis kun relevante valg</li><li>Lad indholdet være hovedpersonen</li><li>Skab en genkendelig rytme</li><li>Gør status tydelig uden støj</li></ul>', tags: ['design', 'principper'], favorite: false, public: true, collaborators: [], createdAt: '2026-11-25T10:00:00.000Z', updatedAt: '2026-11-30T09:30:00.000Z', deleted: false },
      { id: 'p-mikkel-public', notebookId: 'n-mikkel', sectionId: 's-mikkel', authorId: 'u-mikkel', title: 'Sådan husker jeg det, jeg læser', content: '<p>Jeg skriver et spørgsmål før hvert kapitel og besvarer det bagefter med mine egne ord. En uge senere forsøger jeg igen uden bogen.</p>', tags: ['læring', 'bøger'], favorite: false, public: true, collaborators: [], createdAt: '2026-11-23T12:00:00.000Z', updatedAt: '2026-11-29T20:10:00.000Z', deleted: false },
      { id: 'p-aya-public', notebookId: 'n-aya', sectionId: 's-aya', authorId: 'u-aya', title: 'Mit lille eksperiment med fokus', content: '<p>I syv dage lagde jeg telefonen i et andet rum i de første 45 minutter af arbejdsdagen. Resultatet var mindre modstand og bedre noter.</p>', tags: ['fokus', 'eksperiment'], favorite: false, public: true, collaborators: [], createdAt: '2026-11-24T08:00:00.000Z', updatedAt: '2026-11-30T07:45:00.000Z', deleted: false }
    ],
    settings: { githubRepo: '10deep10122/notebook', githubBranch: 'main', geminiModel: 'gemini-2.5-flash' }
  };

  let state = loadState();
  let currentUser = null;
  let activeNotebookId = 'n-study';
  let activeSectionId = 's-ideas';
  let activePageId = 'p-vision';
  let activeView = 'notes';
  let aiUsesAllNotes = true;
  let githubToken = '';
  let geminiKey = '';
  let saveTimer;
  let showingTrash = false;

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.meta && Array.isArray(saved.pages)) return saved;
    } catch (error) { console.warn('Kunne ikke læse gemte data', error); }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedState));
    return clone(seedState);
  }
  function persistState(label = 'Alle ændringer er gemt') {
    state.meta.updatedAt = now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const saveState = $('#saveState');
    if (saveState) saveState.textContent = label;
  }
  function escapeHtml(value = '') {
    return String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
  }
  function sanitizeNoteHtml(html = '') {
    const template = document.createElement('template');
    template.innerHTML = html;
    template.content.querySelectorAll('script, iframe, object, embed, link, style').forEach(node => node.remove());
    template.content.querySelectorAll('*').forEach(node => [...node.attributes].forEach(attr => {
      if (/^on/i.test(attr.name) || (['href', 'src'].includes(attr.name) && /^javascript:/i.test(attr.value))) node.removeAttribute(attr.name);
    }));
    return template.innerHTML;
  }
  function stripHtml(html = '') {
    const element = document.createElement('div');
    element.innerHTML = sanitizeNoteHtml(html)
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, ' ');
    return (element.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function formatDate(iso) {
    const date = new Date(iso);
    const today = new Date();
    const diff = Math.floor((today - date) / 86400000);
    if (diff === 0) return `I dag · ${date.toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' })}`;
    if (diff === 1) return 'I går';
    return date.toLocaleDateString('da-DK', { day: 'numeric', month: 'short' });
  }
  function initials(name = '') { return name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase(); }
  function getUser(id) { return state.users.find(user => user.id === id); }
  function getNotebook(id) { return state.notebooks.find(book => book.id === id); }
  function getPage(id) { return state.pages.find(page => page.id === id); }
  function ownerNotebooks() { return state.notebooks.filter(book => book.ownerId === currentUser?.id); }
  function currentPage() { return getPage(activePageId); }
  function currentBook() { return getNotebook(activeNotebookId); }
  function isPageEditable(page = currentPage()) { return Boolean(page && currentUser && (page.authorId === currentUser.id || page.collaborators?.includes(currentUser.id) || currentUser.role === 'admin')); }

  function toast(message, type = '') {
    const node = document.createElement('div');
    node.className = `toast ${type}`;
    node.textContent = message;
    $('#toastRegion').append(node);
    setTimeout(() => node.remove(), 3400);
  }

  function login(code) {
    const match = state.accessCodes.find(item => item.active && item.code.toUpperCase() === code.trim().toUpperCase());
    if (!match) {
      $('#loginHint').textContent = 'Koden blev ikke fundet. Prøv NORD-2026 eller kontakt en admin.';
      $('#accessCode').select();
      return;
    }
    currentUser = getUser(match.userId);
    if (!currentUser) return toast('Brugeren til denne kode findes ikke.', 'error');
    sessionStorage.setItem(SESSION_USER_KEY, currentUser.id);
    $('#loginScreen').classList.add('is-hidden');
    $('#appShell').classList.remove('is-hidden');
    initialiseUserView();
  }

  function initialiseUserView() {
    const books = ownerNotebooks();
    if (!books.some(book => book.id === activeNotebookId)) activeNotebookId = books[0]?.id || null;
    const book = currentBook();
    if (book && !book.sections.some(section => section.id === activeSectionId)) activeSectionId = book.sections[0]?.id || null;
    const pages = state.pages.filter(page => page.notebookId === activeNotebookId && !page.deleted);
    if (!getPage(activePageId) || (getPage(activePageId).authorId !== currentUser.id && !getPage(activePageId).public)) activePageId = pages[0]?.id || null;
    $('#railAvatar').textContent = currentUser.avatar || initials(currentUser.name);
    $('#railAvatar').style.background = currentUser.color;
    $('#authorAvatar').style.background = currentUser.color;
    $('#adminButton').classList.toggle('is-hidden', currentUser.role !== 'admin');
    $('#workspaceName').textContent = currentUser.role === 'admin' ? 'Administration' : 'Personligt';
    renderAll();
    const hashId = location.hash.match(/^#note=(.+)$/)?.[1];
    if (hashId && getPage(hashId) && (getPage(hashId).public || isPageEditable(getPage(hashId)))) selectPage(hashId);
  }

  function renderAll() {
    renderNotebooks();
    renderSections();
    renderPages();
    renderNote();
    renderCommunity();
    renderAdminUsers();
    updateSyncStatus();
  }

  function renderNotebooks() {
    const books = ownerNotebooks();
    $('#notebookList').innerHTML = books.map(book => {
      const count = state.pages.filter(page => page.notebookId === book.id && !page.deleted).length;
      return `<button class="notebook-item ${book.id === activeNotebookId ? 'is-active' : ''}" data-notebook-id="${escapeHtml(book.id)}"><span class="notebook-color" style="--book-color:${escapeHtml(book.color)}"></span><span>${escapeHtml(book.name)}</span><small>${count}</small></button>`;
    }).join('') || '<p class="field-hint">Ingen notesbøger endnu.</p>';
    $$('.notebook-item').forEach(button => button.addEventListener('click', () => selectNotebook(button.dataset.notebookId)));
  }

  function renderSections() {
    const book = currentBook();
    $('#activeNotebookName').textContent = book?.name || 'Fællesskab';
    $('#sectionTabs').innerHTML = book ? book.sections.map(section => `<button class="section-tab ${section.id === activeSectionId ? 'is-active' : ''}" style="--section-color:${escapeHtml(section.color)}" data-section-id="${escapeHtml(section.id)}">${escapeHtml(section.name)}</button>`).join('') + '<button class="section-tab add-section" data-add-section title="Ny sektion">+</button>' : '';
    $$('.section-tab[data-section-id]').forEach(button => button.addEventListener('click', () => selectSection(button.dataset.sectionId)));
    $('[data-add-section]')?.addEventListener('click', addSection);
  }

  function renderPages() {
    const query = $('#pageSearch').value.trim().toLowerCase();
    let pages = state.pages.filter(page => page.notebookId === activeNotebookId && page.sectionId === activeSectionId && Boolean(page.deleted) === showingTrash);
    if (query) pages = pages.filter(page => `${page.title} ${stripHtml(page.content)} ${page.tags.join(' ')}`.toLowerCase().includes(query));
    pages.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    $('#pageList').innerHTML = pages.length ? `<p class="page-group-label">${showingTrash ? 'PAPIRKURV' : 'SIDER'} · ${pages.length}</p>` + pages.map(page => `<button class="page-item ${page.id === activePageId ? 'is-active' : ''}" data-page-id="${escapeHtml(page.id)}"><strong>${escapeHtml(page.title || 'Uden titel')}</strong><span>${escapeHtml(formatDate(page.updatedAt))} · ${escapeHtml(stripHtml(page.content).slice(0, 34) || 'Tom note')}</span>${page.favorite ? '<svg class="page-star"><use href="#i-star"/></svg>' : ''}</button>`).join('') : `<div class="field-hint" style="padding:16px 10px">${query ? 'Ingen sider matcher søgningen.' : 'Ingen sider her endnu.'}</div>`;
    $$('.page-item').forEach(button => button.addEventListener('click', () => selectPage(button.dataset.pageId)));
    const trashCount = state.pages.filter(page => page.authorId === currentUser?.id && page.deleted).length;
    $('#trashCount').textContent = trashCount;
    $('#trashButton').style.color = showingTrash ? 'var(--accent)' : '';
  }

  function renderNote() {
    const page = currentPage();
    const editor = $('#editorWrap');
    const empty = $('#emptyView');
    if (!page) {
      editor.classList.add('is-hidden');
      empty.classList.remove('is-hidden');
      return;
    }
    editor.classList.remove('is-hidden');
    empty.classList.add('is-hidden');
    const author = getUser(page.authorId);
    const book = getNotebook(page.notebookId);
    const section = book?.sections.find(item => item.id === page.sectionId);
    const editable = isPageEditable(page);
    $('#noteTitle').value = page.title || '';
    $('#noteTitle').readOnly = !editable;
    $('#noteContent').innerHTML = sanitizeNoteHtml(page.content || '');
    $('#noteContent').contentEditable = editable ? 'true' : 'false';
    $('#breadcrumb').innerHTML = `${escapeHtml(book?.name || 'Fællesskab')} <span>/</span> ${escapeHtml(section?.name || `@${author?.username || 'bruger'}`)}`;
    $('#authorName').textContent = author?.name || 'Ukendt';
    $('#authorAvatar').textContent = author?.avatar || initials(author?.name);
    $('#authorAvatar').style.background = author?.color || '#b7d0ff';
    $('#updatedAt').textContent = `${editable ? 'Redigeret' : 'Udgivet'} ${formatDate(page.updatedAt).toLowerCase()}`;
    $('#favoriteButton').classList.toggle('is-active', Boolean(page.favorite));
    $('#favoriteButton').disabled = !editable;
    $('#formatToolbar')?.classList.toggle('is-hidden', !editable);
    $('.format-toolbar').classList.toggle('is-hidden', !editable);
    $('#shareButton').style.display = editable ? '' : 'none';
    $('#tagRow').innerHTML = page.tags.map(tag => `<span class="tag">#${escapeHtml(tag)}</span>`).join('') + (editable ? '<button class="tag add" id="addTagButton">+ tag</button>' : '');
    $('#addTagButton')?.addEventListener('click', addTag);
    $('#aiContextTitle').textContent = aiUsesAllNotes ? 'Alle mine noter' : (page.title || 'Denne note');
    updateWordCount();
  }

  function selectNotebook(id) {
    activeNotebookId = id;
    const book = currentBook();
    activeSectionId = book?.sections[0]?.id || null;
    activePageId = state.pages.find(page => page.notebookId === id && page.sectionId === activeSectionId && !page.deleted)?.id || null;
    activeView = 'notes';
    showingTrash = false;
    showEditorView();
    renderAll();
    closeMobilePanels();
  }
  function selectSection(id) {
    activeSectionId = id;
    activePageId = state.pages.find(page => page.notebookId === activeNotebookId && page.sectionId === id && !page.deleted)?.id || null;
    showingTrash = false;
    renderSections(); renderPages(); renderNote();
  }
  function selectPage(id) {
    const page = getPage(id);
    if (!page) return;
    activePageId = id;
    activeNotebookId = page.notebookId;
    activeSectionId = page.sectionId;
    activeView = 'notes';
    showEditorView();
    renderNotebooks(); renderSections(); renderPages(); renderNote();
    history.replaceState(null, '', `${location.pathname}${location.search}#note=${encodeURIComponent(id)}`);
    closeMobilePanels();
  }
  function showEditorView() {
    $('#communityView').classList.add('is-hidden');
    $('#editorWrap').classList.toggle('is-hidden', !currentPage());
    $('#emptyView').classList.toggle('is-hidden', Boolean(currentPage()));
  }

  function createPage() {
    let book = currentBook();
    if (!book || book.ownerId !== currentUser.id) {
      book = ownerNotebooks()[0];
      if (!book) return addNotebook();
      activeNotebookId = book.id;
    }
    const section = book.sections.find(item => item.id === activeSectionId) || book.sections[0];
    const page = { id: uid('p'), notebookId: book.id, sectionId: section.id, authorId: currentUser.id, title: 'Uden titel', content: '', tags: [], favorite: false, public: false, collaborators: [], createdAt: now(), updatedAt: now(), deleted: false };
    state.pages.push(page);
    activeSectionId = section.id;
    activePageId = page.id;
    showingTrash = false;
    persistState(); renderAll(); showEditorView();
    $('#noteTitle').focus(); $('#noteTitle').select();
  }
  function addNotebook() {
    const name = prompt('Hvad skal notesbogen hedde?', 'Ny notesbog');
    if (!name?.trim()) return;
    const book = { id: uid('n'), ownerId: currentUser.id, name: name.trim(), color: ['#c7f36b','#70a7ff','#a58af8','#f6a96b'][ownerNotebooks().length % 4], sections: [{ id: uid('s'), name: 'Noter', color: '#c7f36b' }] };
    state.notebooks.push(book); persistState(); selectNotebook(book.id); createPage();
  }
  function addSection() {
    const book = currentBook();
    if (!book || book.ownerId !== currentUser.id) return;
    const name = prompt('Navn på den nye sektion:', 'Ny sektion');
    if (!name?.trim()) return;
    const section = { id: uid('s'), name: name.trim(), color: ['#c7f36b','#70a7ff','#a58af8','#f6a96b'][book.sections.length % 4] };
    book.sections.push(section); activeSectionId = section.id; activePageId = null; persistState(); renderAll();
  }
  function addTag() {
    const page = currentPage();
    const tag = prompt('Nyt tag:');
    if (!page || !tag?.trim()) return;
    const clean = tag.trim().replace(/^#/, '').toLowerCase();
    if (!page.tags.includes(clean)) page.tags.push(clean);
    page.updatedAt = now(); persistState(); renderNote();
  }

  function queueNoteSave() {
    const page = currentPage();
    if (!page || !isPageEditable(page)) return;
    $('#saveState').textContent = 'Gemmer…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      page.title = $('#noteTitle').value.trim() || 'Uden titel';
      page.content = sanitizeNoteHtml($('#noteContent').innerHTML);
      page.updatedAt = now();
      persistState(); renderPages(); updateWordCount();
    }, 420);
  }
  function updateWordCount() {
    const text = stripHtml($('#noteContent').innerHTML);
    const count = text ? text.split(/\s+/).length : 0;
    $('#wordCount').textContent = `${count} ${count === 1 ? 'ord' : 'ord'}`;
  }

  function togglePageTrash() {
    const page = currentPage();
    if (!page || !isPageEditable(page)) return toast('Vælg en note, du kan redigere.');
    if (!page.deleted && !confirm(`Flyt “${page.title}” til papirkurven?`)) return;
    page.deleted = !page.deleted;
    page.updatedAt = now();
    persistState(page.deleted ? 'Flyttet til papirkurven' : 'Siden er gendannet');
    activePageId = null;
    renderPages(); renderNote();
    toast(page.deleted ? 'Siden blev flyttet til papirkurven.' : 'Siden blev gendannet.');
  }

  function renderCommunity() {
    const query = ($('#communitySearch')?.value || '').trim().toLowerCase();
    const pages = state.pages.filter(page => page.public && !page.deleted && page.authorId !== currentUser?.id).filter(page => {
      const author = getUser(page.authorId);
      return `${page.title} ${stripHtml(page.content)} ${page.tags.join(' ')} ${author?.name} ${author?.username}`.toLowerCase().includes(query);
    });
    $('#communityGrid').innerHTML = pages.map(page => {
      const author = getUser(page.authorId);
      return `<article class="community-card" data-community-page="${escapeHtml(page.id)}"><div class="community-author"><span class="avatar" style="background:${escapeHtml(author?.color || '#aaa')}">${escapeHtml(author?.avatar || initials(author?.name))}</span><span>${escapeHtml(author?.name || 'Ukendt')} · @${escapeHtml(author?.username || '')}</span></div><h3>${escapeHtml(page.title)}</h3><p>${escapeHtml(stripHtml(page.content).slice(0, 130))}…</p><footer><span>${page.tags.slice(0,2).map(tag => `#${escapeHtml(tag)}`).join(' ')}</span><span>${escapeHtml(formatDate(page.updatedAt))}</span></footer></article>`;
    }).join('') || '<p class="field-hint">Ingen offentlige noter matcher.</p>';
    $$('[data-community-page]').forEach(card => card.addEventListener('click', () => selectPage(card.dataset.communityPage)));
  }

  function switchView(view) {
    activeView = view;
    $$('.rail-button[data-view]').forEach(button => button.classList.toggle('is-active', button.dataset.view === view));
    if (view === 'community') {
      $('#editorWrap').classList.add('is-hidden'); $('#emptyView').classList.add('is-hidden'); $('#communityView').classList.remove('is-hidden'); renderCommunity();
    } else if (view === 'favorites') {
      $('#communityView').classList.add('is-hidden');
      const favorite = state.pages.find(page => page.authorId === currentUser.id && page.favorite && !page.deleted);
      if (favorite) selectPage(favorite.id); else { activePageId = null; showEditorView(); toast('Du har ingen favoritter endnu.'); }
    } else if (view === 'search') {
      $('#pagesPanel').classList.add('is-mobile-open'); $('#pageSearch').focus();
    } else {
      showEditorView();
    }
  }

  function openShareModal() {
    const page = currentPage();
    if (!page) return;
    $('#shareNoteTitle').textContent = page.title;
    $('#publicToggle').checked = Boolean(page.public);
    renderPeopleList();
    $('#shareModal').showModal();
  }
  function renderPeopleList() {
    const page = currentPage();
    const users = [getUser(page.authorId), ...(page.collaborators || []).map(getUser)].filter(Boolean);
    $('#peopleList').innerHTML = users.map((user, index) => `<div class="person-row"><span class="avatar" style="background:${escapeHtml(user.color)}">${escapeHtml(user.avatar)}</span><span>${escapeHtml(user.name)} ${user.id === currentUser.id ? '(dig)' : ''}</span><small>${index === 0 ? 'Ejer' : 'Kan redigere'}</small></div>`).join('');
  }
  function inviteUser() {
    const page = currentPage();
    const username = $('#inviteUser').value.trim().replace(/^@/, '').toLowerCase();
    const user = state.users.find(item => item.username.toLowerCase() === username);
    if (!user) return toast('Brugernavnet findes ikke endnu.', 'error');
    if (user.id === page.authorId || page.collaborators.includes(user.id)) return toast('Brugeren har allerede adgang.');
    page.collaborators.push(user.id); page.updatedAt = now(); persistState(); renderPeopleList(); $('#inviteUser').value = ''; toast(`${user.name} kan nu redigere noten.`);
  }
  async function copyShareLink() {
    const page = currentPage();
    const link = `${location.origin}${location.pathname}#note=${encodeURIComponent(page.id)}`;
    try { await navigator.clipboard.writeText(link); toast('Delingslink kopieret.'); }
    catch { prompt('Kopiér dette link:', link); }
  }

  function toggleAi(open) {
    $('#aiPanel').classList.toggle('is-open', open ?? !$('#aiPanel').classList.contains('is-open'));
    if ($('#aiPanel').classList.contains('is-open')) setTimeout(() => $('#chatInput').focus(), 280);
  }
  function addChatMessage(text, role, loading = false) {
    const message = document.createElement('div');
    message.className = `message ${role}${loading ? ' loading' : ''}`;
    message.innerHTML = role === 'assistant' ? `<div class="message-mark"><svg><use href="#i-spark"/></svg></div><div><p>${escapeHtml(text)}</p></div>` : `<div><p>${escapeHtml(text)}</p></div>`;
    $('#chatMessages').append(message); $('#chatMessages').scrollTop = $('#chatMessages').scrollHeight;
    return message;
  }
  function buildNoteContext() {
    const pages = aiUsesAllNotes ? state.pages.filter(page => page.authorId === currentUser.id && !page.deleted) : [currentPage()].filter(Boolean);
    return pages.map(page => `NOTE: ${page.title}\n${stripHtml(page.content)}`).join('\n\n---\n\n').slice(0, 28000);
  }
  async function askAI(promptText) {
    const prompt = promptText.trim();
    if (!prompt) return;
    toggleAi(true); addChatMessage(prompt, 'user'); $('#chatInput').value = '';
    const loading = addChatMessage('Tænker', 'assistant', true);
    try {
      const answer = geminiKey ? await askGemini(prompt) : localAssistant(prompt);
      loading.remove(); addChatMessage(answer, 'assistant');
    } catch (error) {
      loading.remove(); addChatMessage(`Jeg kunne ikke forbinde til Gemini: ${error.message}. Tjek API-nøgle og model under Indstillinger.`, 'assistant');
    }
  }
  async function askGemini(prompt) {
    const model = state.settings.geminiModel || 'gemini-2.5-flash';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ system_instruction: { parts: [{ text: 'Du er Nord AI, en kortfattet dansk skrive- og tænkeassistent. Brug noterne som kontekst, respekter brugerens stil, og sig tydeligt til hvis svaret ikke findes i noterne.' }] }, contents: [{ role: 'user', parts: [{ text: `MINE NOTER:\n${buildNoteContext()}\n\nSPØRGSMÅL:\n${prompt}` }] }], generationConfig: { temperature: 0.6, maxOutputTokens: 900 } })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || `HTTP ${response.status}`);
    return data.candidates?.[0]?.content?.parts?.map(part => part.text).join('\n') || 'Gemini returnerede ikke noget svar.';
  }
  function localAssistant(prompt) {
    const page = currentPage();
    const text = stripHtml(page?.content || '');
    const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (/opsumm|resume|resumé/i.test(prompt)) return sentences.length ? `Kort opsummeret: ${sentences.slice(0, 3).join(' ')}` : 'Noten er tom, så der er endnu ikke noget at opsummere.';
    if (/næste|handling|opgave|todo/i.test(prompt)) {
      const tasks = [...(page?.content || '').matchAll(/task-line[^>]*>.*?(?:checked[^>]*>)?\s*([^<]+)/gi)].map(match => match[1].trim());
      return tasks.length ? `Jeg fandt disse handlinger: ${tasks.join(' · ')}` : 'Jeg fandt ingen tydelige opgaver. Prøv at tilføje en tjekliste eller forbind Gemini for en dybere analyse.';
    }
    if (/forbedr|omskriv|klar/i.test(prompt)) return 'Jeg kan se din skrivestil og note-kontekst. Tilføj en Gemini API-nøgle under Indstillinger, så kan jeg omskrive teksten direkte; uden nøgle laver jeg kun lokale opsummeringer.';
    const matches = state.pages.filter(item => item.authorId === currentUser.id && stripHtml(item.content).toLowerCase().includes(prompt.toLowerCase().split(/\s+/)[0] || '___'));
    if (matches.length) return `Jeg fandt emnet i: ${matches.slice(0, 4).map(item => item.title).join(', ')}.`;
    return 'Jeg kan lokalt opsummere og finde simple forbindelser i dine noter. For et egentligt AI-svar skal du tilføje en Gemini API-nøgle under Indstillinger.';
  }

  function openSettings() {
    $('#githubRepo').value = state.settings.githubRepo || '10deep10122/notebook';
    $('#githubBranch').value = state.settings.githubBranch || 'main';
    $('#geminiModel').value = state.settings.geminiModel || 'gemini-2.5-flash';
    $('#githubToken').value = githubToken; $('#geminiKey').value = geminiKey;
    $('#settingsModal').showModal();
  }
  function saveSettings() {
    state.settings.githubRepo = $('#githubRepo').value.trim();
    state.settings.githubBranch = $('#githubBranch').value.trim() || 'main';
    state.settings.geminiModel = $('#geminiModel').value.trim() || 'gemini-2.5-flash';
    githubToken = $('#githubToken').value.trim(); geminiKey = $('#geminiKey').value.trim();
    persistState(); updateSyncStatus(); toast('Indstillinger gemt på denne enhed.');
  }
  function updateSyncStatus() {
    const configured = Boolean(state.settings.githubRepo);
    $('#syncLabel').textContent = configured ? state.settings.githubRepo : 'Kun på denne enhed';
    $('#syncDetail').textContent = configured ? (githubToken ? 'Klar til GitHub-sync' : 'Tilføj token for at synkronisere') : 'Forbind GitHub for skybackup';
    $('.sync-dot').style.background = githubToken ? 'var(--accent)' : 'var(--orange)';
  }
  function encodeBase64Unicode(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = ''; bytes.forEach(byte => binary += String.fromCharCode(byte));
    return btoa(binary);
  }
  function decodeBase64Unicode(base64) {
    const binary = atob(base64.replace(/\n/g, ''));
    return new TextDecoder().decode(Uint8Array.from(binary, char => char.charCodeAt(0)));
  }
  async function syncGithub() {
    saveSettings();
    const [owner, repo] = (state.settings.githubRepo || '').split('/');
    if (!owner || !repo || !githubToken) { openSettings(); return toast('Udfyld repository og GitHub-token.', 'error'); }
    const branch = state.settings.githubBranch || 'main';
    const path = 'data/nordnote.json';
    const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path}?ref=${encodeURIComponent(branch)}`;
    const headers = { 'Accept': 'application/vnd.github+json', 'Authorization': `Bearer ${githubToken}`, 'X-GitHub-Api-Version': '2022-11-28' };
    toast('Synkroniserer med GitHub…');
    let remote = null; let sha = null;
    const getResponse = await fetch(url, { headers });
    if (getResponse.ok) {
      const file = await getResponse.json(); sha = file.sha;
      try { remote = JSON.parse(decodeBase64Unicode(file.content)); } catch { remote = null; }
    } else if (getResponse.status !== 404) {
      const detail = await getResponse.json().catch(() => ({})); throw new Error(detail.message || `GitHub svarede ${getResponse.status}`);
    }
    if (remote?.meta?.updatedAt && new Date(remote.meta.updatedAt) > new Date(state.meta.updatedAt)) {
      state = remote; persistState('Hentet fra GitHub'); initialiseUserView(); toast('Nyere noter blev hentet fra GitHub.'); return;
    }
    state.meta.updatedAt = now();
    const payload = { message: `Synkroniser NordNote ${new Date().toLocaleString('da-DK')}`, content: encodeBase64Unicode(JSON.stringify(state, null, 2)), branch, ...(sha ? { sha } : {}) };
    const putResponse = await fetch(url.replace(`?ref=${encodeURIComponent(branch)}`, ''), { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!putResponse.ok) { const detail = await putResponse.json().catch(() => ({})); throw new Error(detail.message || `GitHub svarede ${putResponse.status}`); }
    persistState('Synkroniseret med GitHub'); toast('Noter og brugerkoder er synkroniseret med GitHub.');
  }

  function renderAdminUsers() {
    $('#adminUserList').innerHTML = state.users.map(user => {
      const code = state.accessCodes.find(item => item.userId === user.id && item.active);
      return `<div class="admin-user"><strong>${escapeHtml(user.name)} · @${escapeHtml(user.username)}</strong><span>${escapeHtml(user.role === 'admin' ? 'Administrator' : 'Bruger')}</span><small>${code ? escapeHtml(code.code) : 'Ingen aktiv kode'}</small></div>`;
    }).join('');
  }
  function generateAccessCode() {
    if (currentUser.role !== 'admin') return;
    const name = $('#newUserName').value.trim();
    const username = $('#newUsername').value.trim().replace(/^@/, '').toLowerCase();
    if (!name || !username) return toast('Udfyld både navn og brugernavn.', 'error');
    if (state.users.some(user => user.username.toLowerCase() === username)) return toast('Brugernavnet er allerede taget.', 'error');
    const user = { id: uid('u'), name, username, role: 'user', avatar: initials(name), color: ['#b7d0ff','#f3b2bb','#ffd094','#c6b7ff'][state.users.length % 4] };
    const code = `NORD-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`;
    state.users.push(user); state.accessCodes.push({ code, userId: user.id, createdAt: now(), active: true });
    const book = { id: uid('n'), ownerId: user.id, name: 'Mine noter', color: '#c7f36b', sections: [{ id: uid('s'), name: 'Noter', color: '#c7f36b' }] };
    state.notebooks.push(book); persistState(); renderAdminUsers();
    $('#generatedCode').textContent = code; $('#codeResult').classList.remove('is-hidden');
    $('#newUserName').value = ''; $('#newUsername').value = ''; toast('Bruger og personlig notesbog oprettet.');
  }
  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `nordnote-${new Date().toISOString().slice(0,10)}.json`; link.click(); URL.revokeObjectURL(link.href); toast('Data eksporteret som JSON.');
  }

  function closeMobilePanels() { $$('.panel-mobile').forEach(panel => panel.classList.remove('is-mobile-open')); }
  function bindEvents() {
    $('#loginForm').addEventListener('submit', event => { event.preventDefault(); login($('#accessCode').value); });
    $$('[data-fill-code]').forEach(button => button.addEventListener('click', () => { $('#accessCode').value = button.dataset.fillCode; $('#accessCode').focus(); }));
    $('#newPageButton').addEventListener('click', createPage);
    $$('[data-action="new-page"]').forEach(button => button.addEventListener('click', createPage));
    $('#addNotebookButton').addEventListener('click', addNotebook);
    $('#pageSearch').addEventListener('input', renderPages);
    $('#noteTitle').addEventListener('input', queueNoteSave);
    $('#noteContent').addEventListener('input', () => { queueNoteSave(); updateWordCount(); });
    $('#favoriteButton').addEventListener('click', () => { const page = currentPage(); if (!page) return; page.favorite = !page.favorite; page.updatedAt = now(); persistState(); renderNote(); renderPages(); });
    $('.format-toolbar').addEventListener('click', event => {
      const button = event.target.closest('[data-command]'); if (!button) return;
      event.preventDefault(); $('#noteContent').focus(); document.execCommand(button.dataset.command, false, button.dataset.value || null); queueNoteSave();
    });
    $('#googleButton').addEventListener('click', () => {
      const selected = String(getSelection()).trim(); const query = selected || currentPage()?.title || '';
      window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank', 'noopener,noreferrer');
    });
    $('#aiRewriteButton').addEventListener('click', () => { const selected = String(getSelection()).trim(); askAI(selected ? `Forbedr denne tekst i min skrivestil: “${selected}”` : 'Gør teksten i denne note mere klar'); });
    $('#shareButton').addEventListener('click', openShareModal);
    $('#publicToggle').addEventListener('change', event => { const page = currentPage(); page.public = event.target.checked; page.updatedAt = now(); persistState(); renderCommunity(); toast(page.public ? 'Noten er nu synlig i fællesskabet.' : 'Noten er gjort privat.'); });
    $('#inviteButton').addEventListener('click', inviteUser);
    $('#copyShareLink').addEventListener('click', copyShareLink);
    $('#aiToggle').addEventListener('click', () => toggleAi()); $('#closeAiButton').addEventListener('click', () => toggleAi(false));
    $('#contextToggle').addEventListener('click', event => { aiUsesAllNotes = !aiUsesAllNotes; event.currentTarget.classList.toggle('is-on', aiUsesAllNotes); $('#aiContextTitle').textContent = aiUsesAllNotes ? 'Alle mine noter' : (currentPage()?.title || 'Denne note'); });
    $('#chatForm').addEventListener('submit', event => { event.preventDefault(); askAI($('#chatInput').value); });
    $('#chatInput').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); $('#chatForm').requestSubmit(); } });
    $('#chatInput').addEventListener('input', event => { event.target.style.height = 'auto'; event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`; });
    $$('[data-ai-prompt]').forEach(button => button.addEventListener('click', () => askAI(button.dataset.aiPrompt)));
    $('#settingsButton').addEventListener('click', openSettings); $$('[data-open-modal="settingsModal"]').forEach(button => button.addEventListener('click', openSettings));
    $('#settingsForm').addEventListener('submit', saveSettings); $('#testGithubButton').addEventListener('click', () => syncGithub().catch(error => toast(error.message, 'error'))); $('#syncButton').addEventListener('click', () => githubToken ? syncGithub().catch(error => toast(error.message, 'error')) : openSettings());
    $('#adminButton').addEventListener('click', () => { renderAdminUsers(); $('#adminModal').showModal(); }); $('#createUserButton').addEventListener('click', generateAccessCode); $('#exportDataButton').addEventListener('click', exportData);
    $('#copyCodeButton').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#generatedCode').textContent); toast('Adgangskode kopieret.'); } catch { toast('Markér og kopiér koden manuelt.'); } });
    $('#trashButton').addEventListener('click', () => { showingTrash = !showingTrash; activePageId = null; renderPages(); renderNote(); });
    $('#notebookMenuButton').addEventListener('click', togglePageTrash);
    $('#communitySearch').addEventListener('input', renderCommunity);
    $$('.rail-button[data-view]').forEach(button => button.addEventListener('click', () => switchView(button.dataset.view)));
    $('#mobileMenuButton').addEventListener('click', () => $('#notebooksPanel').classList.toggle('is-mobile-open'));
    $('[data-mobile-back]').addEventListener('click', () => { $('#pagesPanel').classList.remove('is-mobile-open'); $('#notebooksPanel').classList.add('is-mobile-open'); });
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'n') { event.preventDefault(); createPage(); }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#pagesPanel').classList.add('is-mobile-open'); $('#pageSearch').focus(); }
      if (event.key === 'Escape') closeMobilePanels();
    });
    window.addEventListener('beforeunload', () => {
      clearTimeout(saveTimer);
      const page = currentPage();
      if (page && isPageEditable(page)) {
        page.title = $('#noteTitle').value.trim() || 'Uden titel';
        page.content = sanitizeNoteHtml($('#noteContent').innerHTML);
        page.updatedAt = now();
        persistState();
      }
    });
  }

  bindEvents();
  const sessionUser = sessionStorage.getItem(SESSION_USER_KEY);
  if (sessionUser && getUser(sessionUser)) { currentUser = getUser(sessionUser); $('#loginScreen').classList.add('is-hidden'); $('#appShell').classList.remove('is-hidden'); initialiseUserView(); }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
