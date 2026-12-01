(() => {
  'use strict';

  const STORAGE_KEY = 'nordnote.state.v1';
  const SESSION_USER_KEY = 'nordnote.currentUser';
  const PANEL_SIZE_KEY = 'nordnote.panelSizes.v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const now = () => new Date().toISOString();
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  const seedState = {
    meta: { version: 2, updatedAt: now() },
    workspaceGroups: [
      { id: 'g-school', name: 'Skole', createdAt: now() },
      { id: 'g-work', name: 'Arbejde', createdAt: now() }
    ],
    users: [
      { id: 'u-admin', name: 'Sunke', username: 'sunke', role: 'admin', avatar: 'SU', color: '#d7d9de', groupIds: ['g-school', 'g-work'] },
      { id: 'u-alex', name: 'Alex Holm', username: 'alex', role: 'user', avatar: 'AH', color: '#b9bcc1', groupIds: ['g-school'] },
      { id: 'u-sofie', name: 'Sofie Lund', username: 'sofie', role: 'user', avatar: 'SL', color: '#9da0a6', groupIds: ['g-school'] },
      { id: 'u-mikkel', name: 'Mikkel Bæk', username: 'mikkel', role: 'user', avatar: 'MB', color: '#7f8389', groupIds: ['g-work'] },
      { id: 'u-aya', name: 'Aya Noor', username: 'aya', role: 'user', avatar: 'AN', color: '#c9cbd0', groupIds: ['g-work'] }
    ],
    accessCodes: [
      { code: '1234', userId: 'u-admin', createdAt: now(), active: true },
      { code: 'NORD-2026', userId: 'u-alex', createdAt: now(), active: true }
    ],
    notebooks: [
      { id: 'n-study', ownerId: 'u-alex', name: 'Studie', color: '#d7d9de', sections: [{ id: 's-ideas', name: 'Idéer', color: '#d7d9de' }, { id: 's-notes', name: 'Noter', color: '#aeb1b6' }, { id: 's-project', name: 'Projekt', color: '#85898f' }] },
      { id: 'n-personal', ownerId: 'u-alex', name: 'Personligt', color: '#9da0a5', sections: [{ id: 's-journal', name: 'Journal', color: '#9da0a5' }, { id: 's-goals', name: 'Mål', color: '#777b81' }] },
      { id: 'n-work', ownerId: 'u-alex', name: 'Sideprojekt', color: '#b8bbc0', sections: [{ id: 's-build', name: 'Byg', color: '#b8bbc0' }, { id: 's-launch', name: 'Lancering', color: '#d7d9de' }] },
      { id: 'n-sofie', ownerId: 'u-sofie', name: 'Designjournal', color: '#9da0a6', sections: [{ id: 's-sofie', name: 'Delte noter', color: '#9da0a6' }] },
      { id: 'n-mikkel', ownerId: 'u-mikkel', name: 'Læseliste', color: '#7f8389', sections: [{ id: 's-mikkel', name: 'Opsamling', color: '#7f8389' }] },
      { id: 'n-aya', ownerId: 'u-aya', name: 'Hverdagslab', color: '#c9cbd0', sections: [{ id: 's-aya', name: 'Eksperimenter', color: '#c9cbd0' }] }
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
    chats: [
      { id: 'c-school-project', name: 'Skoleprojekt', groupId: 'g-school', members: ['u-alex', 'u-sofie'], createdBy: 'u-alex', createdAt: '2026-11-29T09:00:00.000Z', messages: [{ id: 'm-1', userId: 'u-sofie', text: 'Skal vi samle vores research i den delte note?', createdAt: '2026-12-01T08:20:00.000Z' }, { id: 'm-2', userId: 'u-alex', text: 'Ja, jeg lægger interviewspørgsmålene ind nu.', createdAt: '2026-12-01T08:24:00.000Z' }] },
      { id: 'c-work-team', name: 'Arbejdsteam', groupId: 'g-work', members: ['u-mikkel', 'u-aya'], createdBy: 'u-mikkel', createdAt: '2026-11-28T13:00:00.000Z', messages: [{ id: 'm-3', userId: 'u-aya', text: 'Jeg har delt udkastet. Skriv gerne kommentarer inden fredag.', createdAt: '2026-11-30T14:12:00.000Z' }] }
    ],
    settings: { githubRepo: '10deep10122/notebook', githubBranch: 'data', geminiModel: 'gemini-flash-latest' }
  };

  let state = loadState();
  let currentUser = null;
  let activeNotebookId = 'n-study';
  let activeSectionId = 's-ideas';
  let activePageId = 'p-vision';
  let activeView = 'notes';
  let aiUsesAllNotes = true;
  let githubToken = '';
  let saveTimer;
  let showingTrash = false;
  let activeChatId = 'c-school-project';
  let oneDriveFolderHandle = null;
  let localDataFolderHandle = null;
  let localDataWriteTimer = null;
  let suppressLocalDataWrite = false;

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function migrateState(saved) {
    const migrated = saved;
    migrated.meta = { ...(migrated.meta || {}), version: 2, updatedAt: migrated.meta?.updatedAt || now() };
    migrated.workspaceGroups = migrated.workspaceGroups?.length ? migrated.workspaceGroups : clone(seedState.workspaceGroups);
    migrated.chats = Array.isArray(migrated.chats) ? migrated.chats : clone(seedState.chats);
    migrated.settings = { ...seedState.settings, ...(migrated.settings || {}), githubBranch: migrated.settings?.githubBranch === 'main' ? 'data' : (migrated.settings?.githubBranch || 'data') };
    if (migrated.settings.geminiModel === 'gemini-2.5-flash') migrated.settings.geminiModel = 'gemini-flash-latest';
    const grayPalette = ['#d7d9de', '#b9bcc1', '#9da0a6', '#7f8389', '#c9cbd0'];
    migrated.users.forEach((user, index) => {
      user.color = grayPalette[index % grayPalette.length];
      if (!Array.isArray(user.groupIds)) user.groupIds = index < 3 ? ['g-school'] : ['g-work'];
      if (typeof user.canCreateNotes !== 'boolean') user.canCreateNotes = true;
    });
    const admin = migrated.users.find(user => user.id === 'u-admin');
    if (admin) Object.assign(admin, { username: 'sunke', role: 'admin', groupIds: migrated.workspaceGroups.map(group => group.id), color: '#d7d9de', canCreateNotes: true });
    const adminCode = migrated.accessCodes.find(item => item.userId === 'u-admin');
    if (adminCode) adminCode.active = true;
    else migrated.accessCodes.push({ code: '1234', userId: 'u-admin', createdAt: now(), active: true });
    migrated.notebooks.forEach((book, bookIndex) => {
      book.color = grayPalette[bookIndex % grayPalette.length];
      book.sections.forEach((section, sectionIndex) => section.color = grayPalette[(bookIndex + sectionIndex) % grayPalette.length]);
    });
    return migrated;
  }
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.meta && Array.isArray(saved.pages)) {
        const migrated = migrateState(saved);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch (error) { console.warn('Kunne ikke læse gemte data', error); }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedState));
    return clone(seedState);
  }
  function persistState(label = 'Alle ændringer er gemt') {
    state.meta.updatedAt = now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const saveState = $('#saveState');
    if (saveState) saveState.textContent = label;
    if (!suppressLocalDataWrite) queueLocalDataWrite();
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
  function syncFormatToolbarState() {
    const selection = document.getSelection();
    const editor = $('#noteContent');
    if (!selection?.anchorNode || !editor.contains(selection.anchorNode)) return;
    const statefulCommands = ['bold', 'italic', 'underline', 'insertUnorderedList', 'justifyLeft', 'justifyCenter', 'justifyRight'];
    statefulCommands.forEach(command => {
      const button = $(`.format-toolbar [data-command="${command}"]`);
      if (!button) return;
      try { button.classList.toggle('is-active', document.queryCommandState(command)); }
      catch { button.classList.remove('is-active'); }
    });
    const selectCommands = [
      ['#formatBlockSelect', 'formatBlock', value => value.replace(/[<>]/g, '').toLowerCase()],
      ['#fontFamilySelect', 'fontName', value => value.replace(/["']/g, '')],
      ['#fontSizeSelect', 'fontSize', value => value]
    ];
    selectCommands.forEach(([selector, command, normalize]) => {
      const select = $(selector);
      try {
        const value = normalize(String(document.queryCommandValue(command) || ''));
        const option = [...select.options].find(item => item.value.toLowerCase() === value.toLowerCase());
        if (option) select.value = option.value;
        select.classList.toggle('has-active-format', Boolean(value));
      } catch { select.classList.remove('has-active-format'); }
    });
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
  function mayCreateNotes(user = currentUser) { return Boolean(user && (user.role === 'admin' || user.canCreateNotes !== false)); }
  function sharesGroup(userA, userB) {
    if (!userA || !userB) return false;
    if (userA.role === 'admin' || userB.role === 'admin') return true;
    return (userA.groupIds || []).some(groupId => (userB.groupIds || []).includes(groupId));
  }
  function allowedUsers(groupId = null) {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return state.users.filter(user => !groupId || user.groupIds?.includes(groupId));
    return state.users.filter(user => sharesGroup(currentUser, user) && (!groupId || user.groupIds?.includes(groupId)));
  }
  function allowedChats() {
    if (!currentUser) return [];
    return state.chats.filter(chat => currentUser.role === 'admin' || (chat.members.includes(currentUser.id) && currentUser.groupIds?.includes(chat.groupId)));
  }

  function toast(message, type = '') {
    const node = document.createElement('div');
    node.className = `toast ${type}`;
    node.textContent = message;
    $('#toastRegion').append(node);
    setTimeout(() => node.remove(), 3400);
  }

  function login(username, code) {
    const match = state.accessCodes.find(item => item.active && item.code === code.trim());
    const user = match ? getUser(match.userId) : null;
    if (!match || !user || user.username.toLowerCase() !== username.trim().toLowerCase()) {
      $('#loginHint').textContent = 'Brugernavn eller kode er forkert. Prøv alex / NORD-2026 eller kontakt sunke.';
      $('#accessCode').select();
      return;
    }
    currentUser = user;
    sessionStorage.setItem(SESSION_USER_KEY, currentUser.id);
    $('#loginScreen').classList.add('is-hidden');
    $('#appShell').classList.remove('is-hidden');
    initialiseUserView();
  }

  function openProfile() {
    if (!currentUser) return;
    const groups = (currentUser.groupIds || []).map(id => state.workspaceGroups.find(group => group.id === id)?.name).filter(Boolean);
    $('#profileAvatar').textContent = currentUser.avatar || initials(currentUser.name);
    $('#profileAvatar').style.background = currentUser.color;
    $('#profileDisplayName').textContent = currentUser.name;
    $('#profileUsername').textContent = `@${currentUser.username}`;
    $('#profileRole').textContent = currentUser.role === 'admin' ? 'Administrator' : 'Bruger';
    $('#profileStatus').textContent = mayCreateNotes(currentUser) ? 'Aktiv' : 'Arkiveret · gamle noter er tilgængelige';
    $('#profileGroups').innerHTML = groups.map(name => `<small>${escapeHtml(name)}</small>`).join('') || '<small>Ingen hovedgruppe</small>';
    $('#profileName').value = currentUser.name;
    $('#profileUsernameInput').value = currentUser.username;
    $('#currentProfileCode').value = '';
    $('#newProfileCode').value = '';
    $('#confirmProfileCode').value = '';
    $('#profileModal').showModal();
  }

  function saveProfile(event) {
    event.preventDefault();
    if (!currentUser) return;
    const name = $('#profileName').value.trim();
    const currentCode = $('#currentProfileCode').value;
    const newCode = $('#newProfileCode').value.trim();
    const confirmation = $('#confirmProfileCode').value.trim();
    if (!name) return toast('Visningsnavnet må ikke være tomt.', 'error');
    if (newCode || currentCode || confirmation) {
      const activeCode = state.accessCodes.find(item => item.userId === currentUser.id && item.active);
      if (!activeCode || activeCode.code !== currentCode) return toast('Den nuværende kode er forkert.', 'error');
      if (newCode.length < 4) return toast('Den nye kode skal være mindst 4 tegn.', 'error');
      if (newCode !== confirmation) return toast('De to nye koder er ikke ens.', 'error');
      if (state.accessCodes.some(item => item.active && item.userId !== currentUser.id && item.code === newCode)) return toast('Koden bruges allerede af en anden bruger.', 'error');
      activeCode.active = false;
      state.accessCodes.push({ code: newCode, userId: currentUser.id, createdAt: now(), active: true });
    }
    currentUser.name = name;
    currentUser.avatar = initials(name);
    persistState('Profilen er gemt');
    initialiseUserView();
    $('#profileModal').close();
    toast(newCode ? 'Profil og adgangskode er opdateret.' : 'Profilen er opdateret.');
  }

  function saveEditorBeforeLogout() {
    clearTimeout(saveTimer);
    const page = currentPage();
    if (!page || !isPageEditable(page)) return;
    page.title = $('#noteTitle').value.trim() || 'Uden titel';
    page.content = sanitizeNoteHtml($('#noteContent').innerHTML);
    page.updatedAt = now();
    persistState();
  }

  function logout() {
    saveEditorBeforeLogout();
    sessionStorage.removeItem(SESSION_USER_KEY);
    currentUser = null;
    $$('dialog[open]').forEach(dialog => dialog.close());
    $('#appShell').classList.add('is-hidden');
    $('#loginScreen').classList.remove('is-hidden');
    $('#loginUsername').value = '';
    $('#accessCode').value = '';
    $('#loginHint').innerHTML = 'Log ind med dit brugernavn og din personlige kode.';
    $('#loginUsername').focus();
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
    $('#syncButton').classList.toggle('is-hidden', currentUser.role !== 'admin');
    const creationAllowed = mayCreateNotes();
    $('#newPageButton').disabled = !creationAllowed;
    $('#newPageButton').title = creationAllowed ? 'Opret ny side' : 'Din bruger kan kun tilgå eksisterende noter';
    $('#addNotebookButton').disabled = !creationAllowed;
    $$('[data-action="new-page"]').forEach(button => { button.disabled = !creationAllowed; });
    $('#workspaceName').textContent = currentUser.role === 'admin' ? 'Administration' : 'Personligt';
    const availableChats = allowedChats();
    if (!availableChats.some(chat => chat.id === activeChatId)) activeChatId = availableChats[0]?.id || null;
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
    renderChats();
    renderChat();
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
    $('#sectionTabs').innerHTML = book ? book.sections.map(section => `<button class="section-tab ${section.id === activeSectionId ? 'is-active' : ''}" style="--section-color:${escapeHtml(section.color)}" data-section-id="${escapeHtml(section.id)}">${escapeHtml(section.name)}</button>`).join('') + (mayCreateNotes() ? '<button class="section-tab add-section" data-add-section title="Ny sektion">+</button>' : '') : '';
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
      $('#shareButton').style.display = 'none';
      $('#rewriteButton').style.display = 'none';
      $('#visibilityButton').style.display = 'none';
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
    $('#authorAvatar').style.background = author?.color || '#b9bcc1';
    $('#updatedAt').textContent = `${editable ? 'Redigeret' : 'Udgivet'} ${formatDate(page.updatedAt).toLowerCase()}`;
    $('#favoriteButton').classList.toggle('is-active', Boolean(page.favorite));
    $('#favoriteButton').disabled = !editable;
    $('#formatToolbar')?.classList.toggle('is-hidden', !editable);
    $('.format-toolbar').classList.toggle('is-hidden', !editable);
    $('#shareButton').style.display = editable ? '' : 'none';
    $('#rewriteButton').style.display = editable ? '' : 'none';
    $('#visibilityButton').style.display = editable ? '' : 'none';
    $('#visibilityLabel').textContent = page.public ? 'Offentlig' : 'Privat';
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
    $('#chatView').classList.add('is-hidden');
    $('#editorWrap').classList.toggle('is-hidden', !currentPage());
    $('#emptyView').classList.toggle('is-hidden', Boolean(currentPage()));
  }

  function createPage() {
    if (!mayCreateNotes()) return toast('Din bruger er arkiveret og kan kun arbejde videre i eksisterende noter.', 'error');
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
    if (!mayCreateNotes()) return toast('Din bruger kan ikke oprette flere notesbøger.', 'error');
    const name = prompt('Hvad skal notesbogen hedde?', 'Ny notesbog');
    if (!name?.trim()) return;
    const palette = ['#d7d9de','#b9bcc1','#9da0a6','#7f8389'];
    const book = { id: uid('n'), ownerId: currentUser.id, name: name.trim(), color: palette[ownerNotebooks().length % 4], sections: [{ id: uid('s'), name: 'Noter', color: '#d7d9de' }] };
    state.notebooks.push(book); persistState(); selectNotebook(book.id); createPage();
  }
  function addSection() {
    if (!mayCreateNotes()) return toast('Din bruger kan ikke oprette flere sektioner.', 'error');
    const book = currentBook();
    if (!book || book.ownerId !== currentUser.id) return;
    const name = prompt('Navn på den nye sektion:', 'Ny sektion');
    if (!name?.trim()) return;
    const section = { id: uid('s'), name: name.trim(), color: ['#d7d9de','#b9bcc1','#9da0a6','#7f8389'][book.sections.length % 4] };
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

  function localRewriteHtml(html) {
    const root = document.createElement('div');
    root.innerHTML = sanitizeNoteHtml(html);
    const replacements = new Map([
      ['nødvændigt', 'nødvendigt'], ['gemeni', 'Gemini'], ['guithub', 'GitHub'],
      ['lææser', 'læser'], ['sårn', 'sådan'], ['åp', 'på'], ['idag', 'i dag']
    ]);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      let value = walker.currentNode.nodeValue || '';
      replacements.forEach((correct, wrong) => value = value.replace(new RegExp(`\\b${wrong}\\b`, 'gi'), correct));
      value = value.replace(/\s+([,.!?;:])/g, '$1').replace(/([,.!?;:])(?=[^\s,.!?;:])/g, '$1 ');
      value = value.replace(/(^|[.!?]\s+)([a-zæøå])/g, (_, prefix, letter) => prefix + letter.toUpperCase());
      walker.currentNode.nodeValue = value;
    }
    root.querySelectorAll('p, li, blockquote, .task-line').forEach(node => {
      const text = (node.textContent || '').trim();
      if (text && !/[.!?:;]$/.test(text)) node.append(document.createTextNode('.'));
    });
    return root.innerHTML;
  }

  async function rewriteCurrentNote() {
    const page = currentPage();
    if (!page || !isPageEditable(page)) return toast('Vælg en note, du kan redigere.');
    const button = $('#rewriteButton');
    const label = button.querySelector('span');
    button.disabled = true; label.textContent = 'Renskriver…';
    try {
      const prompt = `Renskriv følgende note på dansk. Ret stavning, store/små bogstaver, punktummer og kommaer, men bevar betydning, tone og præcis HTML-opbygning. Bevar overskrifter, afsnit, lister, links, farver, fremhævninger, tjekbokse og rækkefølge. Returnér KUN HTML uden markdown-hegn.\n\n${page.content}`;
      let rewritten;
      let usedCloud = true;
      try {
        rewritten = (await callGemini(prompt, 'Du er en dansk korrekturlæser. Du må kun rette sproglige fejl og skal bevare HTML-strukturen.')).replace(/^```html\s*|```$/gi, '').trim();
      } catch (error) {
        console.warn('Cloud-AI var ikke tilgængelig; bruger lokal renskrivning', error);
        usedCloud = false;
        rewritten = localRewriteHtml(page.content);
      }
      page.content = sanitizeNoteHtml(rewritten);
      page.updatedAt = now();
      persistState('Noten er renskrevet'); renderNote(); renderPages();
      toast(usedCloud ? 'AI har renskrevet noten og bevaret opsætningen.' : 'Cloud-AI svarede ikke, så noten blev renskrevet lokalt.');
    } catch (error) {
      toast(`Renskrivning mislykkedes: ${error.message}`, 'error');
    } finally {
      button.disabled = false; label.textContent = 'Renskriv noter';
    }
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

  function chatLabel(chat) {
    if (chat.name) return chat.name;
    const others = chat.members.filter(id => id !== currentUser.id).map(id => getUser(id)?.name).filter(Boolean);
    return others.join(', ') || 'Privat chat';
  }
  function renderChats() {
    const query = ($('#chatSearch')?.value || '').trim().toLowerCase();
    const chats = allowedChats().filter(chat => {
      const members = chat.members.map(id => getUser(id)?.name).join(' ');
      return `${chatLabel(chat)} ${members}`.toLowerCase().includes(query);
    }).sort((a, b) => new Date(b.messages.at(-1)?.createdAt || b.createdAt) - new Date(a.messages.at(-1)?.createdAt || a.createdAt));
    $('#adminChatNote').classList.toggle('is-hidden', currentUser?.role !== 'admin');
    $('#chatList').innerHTML = chats.map(chat => {
      const last = chat.messages.at(-1);
      const group = state.workspaceGroups.find(item => item.id === chat.groupId);
      return `<button class="chat-list-item ${chat.id === activeChatId ? 'is-active' : ''}" data-chat-id="${escapeHtml(chat.id)}"><span class="chat-avatar">${escapeHtml(initials(chatLabel(chat)))}</span><strong>${escapeHtml(chatLabel(chat))}${chat.archived ? ' · arkiveret' : ''}</strong><time>${last ? escapeHtml(formatDate(last.createdAt)) : ''}</time><span>${escapeHtml(last?.text || group?.name || chat.archivedGroupName || 'Ny chat')}</span></button>`;
    }).join('') || '<p class="field-hint" style="padding:16px">Ingen chats i denne hovedgruppe.</p>';
    $$('[data-chat-id]').forEach(button => button.addEventListener('click', () => { activeChatId = button.dataset.chatId; renderChats(); renderChat(); }));
    $('.chat-badge').textContent = String(chats.length);
  }
  function renderChat() {
    const chat = state.chats.find(item => item.id === activeChatId);
    const permitted = chat && (currentUser?.role === 'admin' || (chat.members.includes(currentUser?.id) && currentUser?.groupIds?.includes(chat.groupId)));
    if (!permitted) {
      $('#chatHeader').innerHTML = '<div><strong>Vælg en chat</strong><small>Dine private samtaler vises her</small></div>';
      $('#chatThread').innerHTML = '<div class="empty-view"><p>Ingen chat valgt.</p></div>';
      $('#messageInput').disabled = true;
      return;
    }
    $('#messageInput').disabled = false;
    const group = state.workspaceGroups.find(item => item.id === chat.groupId);
    const memberNames = chat.members.map(id => getUser(id)?.name).filter(Boolean).join(', ');
    $('#chatHeader').innerHTML = `<span class="chat-avatar">${escapeHtml(initials(chatLabel(chat)))}</span><div><strong>${escapeHtml(chatLabel(chat))}</strong><small>${escapeHtml(group?.name || chat.archivedGroupName || 'Slettet hovedgruppe')}${chat.archived ? ' · arkiveret' : ''} · ${escapeHtml(memberNames)}${currentUser.role === 'admin' && !chat.members.includes(currentUser.id) ? ' · adminadgang' : ''}</small></div>`;
    $('#chatThread').innerHTML = '<p class="chat-day">Privat samtale · kun gruppens medlemmer og admin</p>' + chat.messages.map(message => {
      const user = getUser(message.userId);
      const mine = message.userId === currentUser.id;
      return `<div class="chat-message ${mine ? 'is-mine' : ''}">${mine ? '' : `<span class="avatar" style="background:${escapeHtml(user?.color || '#888')}">${escapeHtml(user?.avatar || '?')}</span>`}<div class="chat-bubble"><strong>${escapeHtml(user?.name || 'Ukendt')}</strong>${escapeHtml(message.text)}<time>${new Date(message.createdAt).toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' })}</time></div></div>`;
    }).join('');
    $('#chatThread').scrollTop = $('#chatThread').scrollHeight;
  }
  function openChatCreator() {
    const groupIds = currentUser.role === 'admin' ? state.workspaceGroups.map(group => group.id) : currentUser.groupIds || [];
    $('#chatWorkspaceGroup').innerHTML = groupIds.map(id => { const group = state.workspaceGroups.find(item => item.id === id); return `<option value="${escapeHtml(id)}">${escapeHtml(group?.name || id)}</option>`; }).join('');
    populateMemberPicker(); $('#chatModal').showModal();
  }
  function populateMemberPicker() {
    const groupId = $('#chatWorkspaceGroup').value;
    $('#memberPicker').innerHTML = allowedUsers(groupId).filter(user => user.id !== currentUser.id && user.role !== 'admin').map(user => `<label class="member-option"><input type="checkbox" value="${escapeHtml(user.id)}"><span class="avatar" style="background:${escapeHtml(user.color)}">${escapeHtml(user.avatar)}</span><span>${escapeHtml(user.name)} · @${escapeHtml(user.username)}</span></label>`).join('') || '<p class="field-hint">Ingen andre brugere i gruppen.</p>';
  }
  function createChat() {
    const selected = $$('#memberPicker input:checked').map(input => input.value);
    const groupId = $('#chatWorkspaceGroup').value;
    if (!selected.length) return toast('Vælg mindst én person.', 'error');
    const chat = { id: uid('c'), name: $('#chatName').value.trim() || (selected.length > 1 ? 'Ny gruppechat' : ''), groupId, members: [...new Set([currentUser.id, ...selected])], createdBy: currentUser.id, createdAt: now(), messages: [] };
    state.chats.push(chat); activeChatId = chat.id; persistState(); $('#chatModal').close(); $('#chatName').value = ''; renderChats(); renderChat(); toast('Den private chat er oprettet.');
  }
  function sendMessage() {
    const chat = state.chats.find(item => item.id === activeChatId);
    const text = $('#messageInput').value.trim();
    if (!chat || !text) return;
    if (currentUser.role !== 'admin' && !chat.members.includes(currentUser.id)) return toast('Du har ikke adgang til denne chat.', 'error');
    chat.messages.push({ id: uid('m'), userId: currentUser.id, text, createdAt: now() });
    $('#messageInput').value = ''; persistState(); renderChats(); renderChat();
  }

  function renderWorkspaceGroups() {
    const selected = new Set([...$('#newUserGroups').selectedOptions].map(option => option.value));
    $('#newUserGroups').innerHTML = state.workspaceGroups.map(group => `<option value="${escapeHtml(group.id)}" ${selected.has(group.id) ? 'selected' : ''}>${escapeHtml(group.name)}</option>`).join('');
    $('#workspaceGroupList').innerHTML = state.workspaceGroups.map(group => {
      const count = state.users.filter(user => user.groupIds?.includes(group.id)).length;
      return `<div class="workspace-group-chip"><span>${escapeHtml(group.name)} · ${count} brugere</span><button type="button" data-group-edit="${escapeHtml(group.id)}">Omdøb</button><button type="button" class="danger-action" data-group-delete="${escapeHtml(group.id)}">Slet</button></div>`;
    }).join('');
    $$('[data-group-edit]').forEach(button => button.addEventListener('click', () => renameWorkspaceGroup(button.dataset.groupEdit)));
    $$('[data-group-delete]').forEach(button => button.addEventListener('click', () => deleteWorkspaceGroup(button.dataset.groupDelete)));
  }
  function createWorkspaceGroup() {
    if (currentUser.role !== 'admin') return;
    const name = $('#newWorkspaceGroup').value.trim();
    if (!name) return toast('Skriv et navn på hovedgruppen.', 'error');
    if (state.workspaceGroups.some(group => group.name.toLowerCase() === name.toLowerCase())) return toast('Hovedgruppen findes allerede.', 'error');
    const group = { id: uid('g'), name, createdAt: now() };
    state.workspaceGroups.push(group); currentUser.groupIds.push(group.id); $('#newWorkspaceGroup').value = ''; persistState(); renderWorkspaceGroups(); toast(`${name} er oprettet.`);
  }
  function renameWorkspaceGroup(groupId) {
    if (currentUser.role !== 'admin') return;
    const group = state.workspaceGroups.find(item => item.id === groupId);
    if (!group) return;
    const name = prompt('Nyt navn på hovedgruppen:', group.name);
    if (!name?.trim() || name.trim() === group.name) return;
    if (state.workspaceGroups.some(item => item.id !== groupId && item.name.toLowerCase() === name.trim().toLowerCase())) return toast('En hovedgruppe har allerede dette navn.', 'error');
    group.name = name.trim(); persistState(); renderAll(); toast('Hovedgruppen er omdøbt.');
  }
  function deleteWorkspaceGroup(groupId) {
    if (currentUser.role !== 'admin') return;
    if (state.workspaceGroups.length <= 1) return toast('Den sidste hovedgruppe kan ikke slettes.', 'error');
    const group = state.workspaceGroups.find(item => item.id === groupId);
    if (!group) return;
    const affectedUsers = state.users.filter(user => user.role !== 'admin' && user.groupIds?.includes(groupId)).length;
    const affectedChats = state.chats.filter(chat => chat.groupId === groupId && !chat.archived).length;
    if (!confirm(`Slet hovedgruppen “${group.name}”? ${affectedUsers} brugere mister gruppetilhørsforholdet. ${affectedChats} chats arkiveres, men ingen noter eller beskeder slettes.`)) return;
    state.workspaceGroups = state.workspaceGroups.filter(item => item.id !== groupId);
    state.users.forEach(user => user.groupIds = (user.groupIds || []).filter(id => id !== groupId));
    state.chats.forEach(chat => { if (chat.groupId === groupId) { chat.archived = true; chat.archivedGroupName = group.name; } });
    currentUser.groupIds = state.workspaceGroups.map(item => item.id);
    persistState(); renderAll(); toast(`Hovedgruppen ${group.name} er slettet. Historiske data er bevaret.`);
  }

  function renderCommunity() {
    const query = ($('#communitySearch')?.value || '').trim().toLowerCase();
    const pages = state.pages.filter(page => page.public && !page.deleted && page.authorId !== currentUser?.id && sharesGroup(currentUser, getUser(page.authorId))).filter(page => {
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
    $('#appShell').classList.toggle('is-chat-mode', view === 'chat');
    if (view === 'chat') toggleAi(false);
    $$('.rail-button[data-view]').forEach(button => button.classList.toggle('is-active', button.dataset.view === view));
    $('#chatView').classList.add('is-hidden');
    if (view === 'community') {
      $('#editorWrap').classList.add('is-hidden'); $('#emptyView').classList.add('is-hidden'); $('#communityView').classList.remove('is-hidden'); renderCommunity();
    } else if (view === 'chat') {
      $('#editorWrap').classList.add('is-hidden'); $('#emptyView').classList.add('is-hidden'); $('#communityView').classList.add('is-hidden'); $('#chatView').classList.remove('is-hidden'); renderChats(); renderChat();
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
    if (!sharesGroup(currentUser, user)) return toast('Brugeren er ikke i samme hovedgruppe.', 'error');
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
      const answer = await askGemini(prompt);
      loading.remove(); addChatMessage(answer, 'assistant');
    } catch (error) {
      console.warn('Cloud-AI var ikke tilgængelig; bruger lokal assistent', error);
      loading.remove(); addChatMessage(`${localAssistant(prompt)}\n\nCloud-AI er midlertidigt utilgængelig: ${error.message}`, 'assistant');
    }
  }
  async function askGemini(prompt) {
    return callGemini(`MINE NOTER:\n${buildNoteContext()}\n\nSPØRGSMÅL:\n${prompt}`, 'Du er Nord AI, en kortfattet dansk skrive- og tænkeassistent. Brug noterne som kontekst, respekter brugerens stil, og sig tydeligt til hvis svaret ikke findes i noterne.');
  }
  async function callGemini(prompt, systemInstruction) {
    if (!location.protocol.startsWith('http')) throw new Error('åbn den hostede udgave for cloud-AI');
    const response = await fetch('/api/gemini', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: state.settings.geminiModel || 'gemini-flash-latest', prompt, systemInstruction })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    return data.text || 'Gemini returnerede ikke noget svar.';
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
    if (/forbedr|omskriv|klar/i.test(prompt)) return 'Jeg kan se din skrivestil og note-kontekst. Cloud-AI svarer ikke lige nu, så jeg kan kun lave en enkel lokal analyse.';
    const matches = state.pages.filter(item => item.authorId === currentUser.id && stripHtml(item.content).toLowerCase().includes(prompt.toLowerCase().split(/\s+/)[0] || '___'));
    if (matches.length) return `Jeg fandt emnet i: ${matches.slice(0, 4).map(item => item.title).join(', ')}.`;
    return 'Jeg kan lokalt opsummere og finde simple forbindelser i dine noter, mens cloud-AI er utilgængelig.';
  }

  async function refreshCloudAiStatus() {
    const status = $('#cloudAiStatus');
    status.classList.remove('is-online', 'is-offline');
    status.querySelector('span').textContent = 'Kontrollerer cloudforbindelsen…';
    if (!location.protocol.startsWith('http')) {
      status.classList.add('is-offline');
      status.querySelector('span').textContent = 'Cloud-AI bruges på den hostede udgave; lokal hjælp virker stadig her.';
      return;
    }
    try {
      const response = await fetch('/api/gemini/status', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok || !data.configured) throw new Error();
      status.classList.add('is-online');
      status.querySelector('span').textContent = 'Cloudnøglen er konfigureret og skjult for browseren.';
    } catch {
      status.classList.add('is-offline');
      status.querySelector('span').textContent = 'Cloud-AI er ikke tilgængelig på denne adresse; lokal hjælp bruges som reserve.';
    }
  }

  function openSettings() {
    $('#githubRepo').value = state.settings.githubRepo || '10deep10122/notebook';
    $('#githubBranch').value = state.settings.githubBranch || 'data';
    $('#geminiModel').value = state.settings.geminiModel || 'gemini-flash-latest';
    $('#githubToken').value = githubToken;
    $('#githubSettingsSection').classList.toggle('is-hidden', currentUser.role !== 'admin');
    $('#settingsModal').showModal();
    refreshCloudAiStatus();
  }
  function saveSettings() {
    if (currentUser.role === 'admin') {
      state.settings.githubRepo = $('#githubRepo').value.trim();
      state.settings.githubBranch = $('#githubBranch').value.trim() || 'data';
      githubToken = $('#githubToken').value.trim();
    }
    state.settings.geminiModel = $('#geminiModel').value.trim() || 'gemini-flash-latest';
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
    if (currentUser.role !== 'admin') return toast('Kun sunke/admin kan synkronisere GitHub.', 'error');
    saveSettings();
    const [owner, repo] = (state.settings.githubRepo || '').split('/');
    if (!owner || !repo || !githubToken) { openSettings(); return toast('Udfyld repository og GitHub-token.', 'error'); }
    const branch = state.settings.githubBranch || 'data';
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

  function openHandleDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('nordnote.local-handles', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('handles');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function storeLocalDataHandle(handle) {
    const db = await openHandleDatabase();
    await new Promise((resolve, reject) => {
      const transaction = db.transaction('handles', 'readwrite');
      transaction.objectStore('handles').put(handle, 'local-data-folder');
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
    db.close();
  }
  async function restoreStoredLocalDataHandle() {
    const db = await openHandleDatabase();
    const handle = await new Promise((resolve, reject) => {
      const request = db.transaction('handles').objectStore('handles').get('local-data-folder');
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return handle;
  }
  async function localDataPermission(handle, request = false) {
    if (!handle) return false;
    const options = { mode: 'readwrite' };
    if ((await handle.queryPermission(options)) === 'granted') return true;
    return request && (await handle.requestPermission(options)) === 'granted';
  }
  async function readLocalDataFile() {
    if (!localDataFolderHandle) return null;
    const fileHandle = await localDataFolderHandle.getFileHandle('nordnote.json', { create: true });
    const file = await fileHandle.getFile();
    if (!file.size) return null;
    try { return JSON.parse(await file.text()); }
    catch { throw new Error('nordnote.json indeholder ugyldig JSON'); }
  }
  async function writeLocalDataFile() {
    if (!localDataFolderHandle || !(await localDataPermission(localDataFolderHandle))) return false;
    const fileHandle = await localDataFolderHandle.getFileHandle('nordnote.json', { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(JSON.stringify(state, null, 2));
    await writable.close();
    return true;
  }
  function queueLocalDataWrite() {
    if (!localDataFolderHandle) return;
    clearTimeout(localDataWriteTimer);
    localDataWriteTimer = setTimeout(() => writeLocalDataFile().then(written => {
      if (written) $('#localDataStatus').textContent = `Forbundet: ${localDataFolderHandle.name} · sidst gemt ${new Date().toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' })}`;
    }).catch(error => toast(`Lokal data kunne ikke gemmes: ${error.message}`, 'error')), 550);
  }
  function isValidLocalData(data) {
    return Boolean(data?.meta?.updatedAt && Array.isArray(data.users) && Array.isArray(data.pages) && Array.isArray(data.chats));
  }
  function activateExternalState(data, message) {
    suppressLocalDataWrite = true;
    state = migrateState(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    suppressLocalDataWrite = false;
    const sessionId = sessionStorage.getItem(SESSION_USER_KEY);
    currentUser = sessionId ? getUser(sessionId) : null;
    if (currentUser) initialiseUserView();
    else { sessionStorage.removeItem(SESSION_USER_KEY); $('#loginScreen').classList.remove('is-hidden'); $('#appShell').classList.add('is-hidden'); }
    if (message) toast(message);
  }
  async function syncLocalDataFolder(requestPermission = false) {
    if (!localDataFolderHandle) return connectLocalDataFolder();
    if (!(await localDataPermission(localDataFolderHandle, requestPermission))) {
      $('#localDataStatus').textContent = 'Datamappen er husket, men kræver ny adgang. Klik “Indlæs og gem nu”.';
      return false;
    }
    const diskState = await readLocalDataFile();
    const diskIsNewer = isValidLocalData(diskState) && new Date(diskState.meta.updatedAt) > new Date(state.meta.updatedAt);
    if (diskIsNewer) {
      activateExternalState(diskState, 'Nyere data blev indlæst fra data/nordnote.json.');
    } else {
      await writeLocalDataFile();
    }
    $('#localDataStatus').textContent = `Forbundet: ${localDataFolderHandle.name}. Alle ændringer gemmes automatisk i nordnote.json.`;
    return true;
  }
  async function connectLocalDataFolder() {
    if (!window.showDirectoryPicker) return toast('Åbn index.html i Chrome eller Edge for at bruge en lokal datamappe.', 'error');
    try {
      localDataFolderHandle = await window.showDirectoryPicker({ id: 'nordnote-local-data', mode: 'readwrite', startIn: 'documents' });
      if (!(await localDataPermission(localDataFolderHandle, true))) return;
      await storeLocalDataHandle(localDataFolderHandle);
      await syncLocalDataFolder(false);
    } catch (error) {
      if (error.name !== 'AbortError') toast(`Datamappen kunne ikke åbnes: ${error.message}`, 'error');
    }
  }
  async function restoreLocalDataFolder() {
    try {
      localDataFolderHandle = await restoreStoredLocalDataHandle();
      if (!localDataFolderHandle) return;
      if (await localDataPermission(localDataFolderHandle)) await syncLocalDataFolder(false);
      else $('#localDataStatus').textContent = `Husket mappe: ${localDataFolderHandle.name}. Klik “Indlæs og gem nu” for at genforbinde.`;
    } catch (error) { console.warn('Kunne ikke gendanne lokal datamappe', error); }
  }
  async function loadAdjacentDataFile() {
    try {
      const response = await fetch('../data/nordnote.json', { cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();
      if (isValidLocalData(data) && new Date(data.meta.updatedAt) > new Date(state.meta.updatedAt)) activateExternalState(data, 'Nyere data blev automatisk indlæst fra den lokale data-mappe.');
    } catch { /* file:// kan blokere fetch; mappevælger/import er fallback */ }
  }
  function downloadLocalData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob); link.download = 'nordnote.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 500);
    toast('nordnote.json er downloadet. Flyt den eventuelt til projektets data-mappe.');
  }
  async function importLocalData(file) {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!isValidLocalData(data)) throw new Error('Filen mangler NordNote-data');
      activateExternalState(data, 'Data blev indlæst fra nordnote.json.');
      if (localDataFolderHandle) queueLocalDataWrite();
    } catch (error) { toast(`JSON kunne ikke importeres: ${error.message}`, 'error'); }
    $('#importLocalDataInput').value = '';
  }

  async function chooseOneDriveFolder() {
    if (!window.showDirectoryPicker) return toast('Din browser understøtter ikke direkte mappebackup. Brug download-fallbacken.', 'error');
    try {
      oneDriveFolderHandle = await window.showDirectoryPicker({ id: 'nordnote-onedrive', mode: 'readwrite' });
      $('#oneDriveStatus').textContent = `Valgt mappe: ${oneDriveFolderHandle.name}. Kun denne fane har adgang.`;
      toast('Privat backupmappe er klar.');
    } catch (error) {
      if (error.name !== 'AbortError') toast(`Mappen kunne ikke åbnes: ${error.message}`, 'error');
    }
  }
  function wordDocument(page) {
    const author = getUser(page.authorId);
    return `<!doctype html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${escapeHtml(page.title)}</title><style>body{font-family:Calibri,Arial,sans-serif;max-width:780px;margin:48px;color:#191919;line-height:1.55}h1{font-size:30px}h2{font-size:22px;margin-top:28px}blockquote{border-left:3px solid #777;padding:10px 16px;color:#444;background:#f4f4f4}.meta{color:#777;font-size:12px;border-bottom:1px solid #ddd;padding-bottom:14px;margin-bottom:24px}.task-line{margin:8px 0}</style></head><body><h1>${escapeHtml(page.title)}</h1><p class="meta">NordNote · ${escapeHtml(author?.name || '')} · ${escapeHtml(new Date(page.updatedAt).toLocaleString('da-DK'))}</p>${sanitizeNoteHtml(page.content)}<p class="meta">Tags: ${page.tags.map(tag => `#${escapeHtml(tag)}`).join(' ')}</p></body></html>`;
  }
  function safeFileName(title) { return (title || 'Uden titel').replace(/[<>:"/\\|?*\x00-\x1F]/g, '-').slice(0, 80); }
  async function writeWordBackup(page) {
    const html = wordDocument(page);
    if (oneDriveFolderHandle) {
      const handle = await oneDriveFolderHandle.getFileHandle(`${safeFileName(page.title)}.doc`, { create: true });
      const writable = await handle.createWritable(); await writable.write(html); await writable.close();
      return;
    }
    const blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `${safeFileName(page.title)}.doc`; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 500);
  }
  async function backupOneDrive(all = false) {
    const pages = all ? state.pages.filter(page => page.authorId === currentUser.id && !page.deleted) : [currentPage()].filter(Boolean);
    if (!pages.length) return toast('Der er ingen noter at tage backup af.', 'error');
    try {
      for (const page of pages) await writeWordBackup(page);
      toast(oneDriveFolderHandle ? `${pages.length} note${pages.length === 1 ? '' : 'r'} er gemt privat i OneDrive-mappen.` : `${pages.length} Word-backup${pages.length === 1 ? '' : 's'} er downloadet.`);
    } catch (error) { toast(`Backup mislykkedes: ${error.message}`, 'error'); }
  }

  function renderAdminUsers() {
    $('#adminUserList').innerHTML = state.users.map(user => {
      const code = state.accessCodes.find(item => item.userId === user.id && item.active);
      const groups = (user.groupIds || []).map(id => state.workspaceGroups.find(group => group.id === id)?.name).filter(Boolean).join(', ');
      const archived = user.role !== 'admin' && user.canCreateNotes === false;
      return `<div class="admin-user ${archived ? 'is-archived' : ''}"><strong>${escapeHtml(user.name)} · @${escapeHtml(user.username)}</strong><span>${escapeHtml(user.role === 'admin' ? 'Administrator · alle grupper' : `${groups || 'Ingen hovedgruppe'}${archived ? ' · arkiveret' : ''}`)}</span><small>${code ? escapeHtml(code.code) : 'Ingen aktiv kode'}</small>${user.role === 'admin' ? '' : `<div class="admin-user-actions"><button type="button" data-user-groups="${escapeHtml(user.id)}">Redigér grupper</button><button type="button" class="${archived ? '' : 'danger-action'}" data-user-archive="${escapeHtml(user.id)}">${archived ? 'Genaktivér' : 'Slet/arkivér bruger'}</button></div>`}</div>`;
    }).join('');
    $$('[data-user-archive]').forEach(button => button.addEventListener('click', () => toggleUserArchive(button.dataset.userArchive)));
    $$('[data-user-groups]').forEach(button => button.addEventListener('click', () => editUserGroups(button.dataset.userGroups)));
    renderWorkspaceGroups();
  }
  function toggleUserArchive(userId) {
    if (currentUser.role !== 'admin') return;
    const user = getUser(userId);
    if (!user || user.role === 'admin') return;
    const willArchive = user.canCreateNotes !== false;
    if (willArchive && !confirm(`Arkivér ${user.name}? Brugeren kan stadig logge ind og redigere gamle noter, men kan ikke oprette nye.`)) return;
    user.canCreateNotes = !willArchive;
    persistState(); renderAdminUsers();
    toast(willArchive ? `${user.name} er arkiveret. Gamle noter og login er bevaret.` : `${user.name} kan igen oprette nye noter.`);
  }
  function editUserGroups(userId) {
    if (currentUser.role !== 'admin') return;
    const user = getUser(userId);
    if (!user || user.role === 'admin') return;
    const currentNames = (user.groupIds || []).map(id => state.workspaceGroups.find(group => group.id === id)?.name).filter(Boolean).join(', ');
    const available = state.workspaceGroups.map(group => group.name).join(', ');
    const answer = prompt(`Skriv gruppenavne adskilt med komma.\nMulige grupper: ${available}`, currentNames);
    if (answer === null) return;
    const requested = answer.split(',').map(name => name.trim().toLowerCase()).filter(Boolean);
    const matches = state.workspaceGroups.filter(group => requested.includes(group.name.toLowerCase()));
    const unknown = requested.filter(name => !state.workspaceGroups.some(group => group.name.toLowerCase() === name));
    if (unknown.length) return toast(`Ukendte grupper: ${unknown.join(', ')}`, 'error');
    user.groupIds = matches.map(group => group.id);
    persistState(); renderAdminUsers(); toast(`${user.name}s grupper er opdateret.`);
  }
  function generateAccessCode() {
    if (currentUser.role !== 'admin') return;
    const name = $('#newUserName').value.trim();
    const username = $('#newUsername').value.trim().replace(/^@/, '').toLowerCase();
    const groupIds = [...$('#newUserGroups').selectedOptions].map(option => option.value);
    if (!name || !username) return toast('Udfyld både navn og brugernavn.', 'error');
    if (!groupIds.length) return toast('Vælg mindst én hovedgruppe.', 'error');
    if (state.users.some(user => user.username.toLowerCase() === username)) return toast('Brugernavnet er allerede taget.', 'error');
    const user = { id: uid('u'), name, username, role: 'user', avatar: initials(name), color: ['#d7d9de','#b9bcc1','#9da0a6','#7f8389'][state.users.length % 4], groupIds, canCreateNotes: true };
    const code = `NORD-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`;
    state.users.push(user); state.accessCodes.push({ code, userId: user.id, createdAt: now(), active: true });
    const book = { id: uid('n'), ownerId: user.id, name: 'Mine noter', color: '#d7d9de', sections: [{ id: uid('s'), name: 'Noter', color: '#d7d9de' }] };
    state.notebooks.push(book); persistState(); renderAdminUsers();
    $('#generatedCode').textContent = code; $('#codeResult').classList.remove('is-hidden');
    $('#newUserName').value = ''; $('#newUsername').value = ''; toast('Bruger og personlig notesbog oprettet.');
  }
  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `nordnote-${new Date().toISOString().slice(0,10)}.json`; link.click(); URL.revokeObjectURL(link.href); toast('Data eksporteret som JSON.');
  }

  function closeMobilePanels() { $$('.panel-mobile').forEach(panel => panel.classList.remove('is-mobile-open')); }
  function setupPanelResizers() {
    const config = {
      books: { property: '--books', min: 180, max: 360, direction: 1 },
      pages: { property: '--pages', min: 210, max: 440, direction: 1 },
      ai: { property: '--ai-width', min: 280, max: 560, direction: -1 }
    };
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(PANEL_SIZE_KEY)) || {}; } catch { saved = {}; }
    Object.entries(config).forEach(([name, item]) => {
      const value = Number(saved[name]);
      if (Number.isFinite(value)) document.documentElement.style.setProperty(item.property, `${Math.min(item.max, Math.max(item.min, value))}px`);
    });
    $$('[data-resize-panel]').forEach(handle => {
      handle.addEventListener('pointerdown', event => {
        if (innerWidth <= 850) return;
        const name = handle.dataset.resizePanel;
        const item = config[name];
        const startX = event.clientX;
        const startSize = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(item.property));
        handle.setPointerCapture(event.pointerId);
        handle.classList.add('is-dragging');
        document.body.classList.add('is-resizing-panels');
        const move = moveEvent => {
          const next = Math.min(item.max, Math.max(item.min, startSize + ((moveEvent.clientX - startX) * item.direction)));
          document.documentElement.style.setProperty(item.property, `${Math.round(next)}px`);
          saved[name] = Math.round(next);
        };
        const stop = () => {
          handle.classList.remove('is-dragging');
          document.body.classList.remove('is-resizing-panels');
          localStorage.setItem(PANEL_SIZE_KEY, JSON.stringify(saved));
          handle.removeEventListener('pointermove', move);
          handle.removeEventListener('pointerup', stop);
          handle.removeEventListener('pointercancel', stop);
        };
        handle.addEventListener('pointermove', move);
        handle.addEventListener('pointerup', stop);
        handle.addEventListener('pointercancel', stop);
      });
    });
  }
  function bindEvents() {
    $('#loginForm').addEventListener('submit', event => { event.preventDefault(); login($('#loginUsername').value, $('#accessCode').value); });
    $$('[data-fill-code]').forEach(button => button.addEventListener('click', () => { $('#loginUsername').value = button.dataset.fillUser; $('#accessCode').value = button.dataset.fillCode; $('#accessCode').focus(); }));
    $('#newPageButton').addEventListener('click', createPage);
    $$('[data-action="new-page"]').forEach(button => button.addEventListener('click', createPage));
    $('#addNotebookButton').addEventListener('click', addNotebook);
    $('#pageSearch').addEventListener('input', renderPages);
    $('#noteTitle').addEventListener('input', queueNoteSave);
    $('#noteContent').addEventListener('input', () => { queueNoteSave(); updateWordCount(); });
    $('#favoriteButton').addEventListener('click', () => { const page = currentPage(); if (!page) return; page.favorite = !page.favorite; page.updatedAt = now(); persistState(); renderNote(); renderPages(); });
    $('.format-toolbar').addEventListener('click', event => {
      const button = event.target.closest('[data-command]'); if (!button) return;
      event.preventDefault(); $('#noteContent').focus(); document.execCommand(button.dataset.command, false, button.dataset.value || null); queueNoteSave(); syncFormatToolbarState();
    });
    $('#formatBlockSelect').addEventListener('change', event => { $('#noteContent').focus(); document.execCommand('formatBlock', false, event.target.value); queueNoteSave(); });
    $('#fontFamilySelect').addEventListener('change', event => { $('#noteContent').focus(); document.execCommand('fontName', false, event.target.value); queueNoteSave(); });
    $('#fontSizeSelect').addEventListener('change', event => { $('#noteContent').focus(); document.execCommand('fontSize', false, event.target.value); queueNoteSave(); });
    $('#noteContent').addEventListener('keyup', syncFormatToolbarState);
    $('#noteContent').addEventListener('mouseup', syncFormatToolbarState);
    document.addEventListener('selectionchange', syncFormatToolbarState);
    $('#textColorInput').addEventListener('input', event => { $('#noteContent').focus(); document.execCommand('foreColor', false, event.target.value); queueNoteSave(); });
    $('#highlightColorInput').addEventListener('input', event => { $('#noteContent').focus(); document.execCommand('hiliteColor', false, event.target.value); queueNoteSave(); });
    $('#googleButton').addEventListener('click', () => {
      const selected = String(getSelection()).trim(); const query = selected || currentPage()?.title || '';
      window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank', 'noopener,noreferrer');
    });
    $('#aiRewriteButton').addEventListener('click', () => { const selected = String(getSelection()).trim(); askAI(selected ? `Forbedr denne tekst i min skrivestil: “${selected}”` : 'Gør teksten i denne note mere klar'); });
    $('#rewriteButton').addEventListener('click', rewriteCurrentNote);
    $('#shareButton').addEventListener('click', openShareModal);
    $('#visibilityButton').addEventListener('click', openShareModal);
    $('#publicToggle').addEventListener('change', event => { const page = currentPage(); page.public = event.target.checked; page.updatedAt = now(); persistState(); renderCommunity(); renderNote(); toast(page.public ? 'Noten er nu synlig for brugere i dine hovedgrupper.' : 'Noten er gjort privat.'); });
    $('#inviteButton').addEventListener('click', inviteUser);
    $('#copyShareLink').addEventListener('click', copyShareLink);
    $('#aiToggle').addEventListener('click', () => toggleAi()); $('#closeAiButton').addEventListener('click', () => toggleAi(false));
    $('#contextToggle').addEventListener('click', event => { aiUsesAllNotes = !aiUsesAllNotes; event.currentTarget.classList.toggle('is-on', aiUsesAllNotes); $('#aiContextTitle').textContent = aiUsesAllNotes ? 'Alle mine noter' : (currentPage()?.title || 'Denne note'); });
    $('#chatForm').addEventListener('submit', event => { event.preventDefault(); askAI($('#chatInput').value); });
    $('#chatInput').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); $('#chatForm').requestSubmit(); } });
    $('#chatInput').addEventListener('input', event => { event.target.style.height = 'auto'; event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`; });
    $$('[data-ai-prompt]').forEach(button => button.addEventListener('click', () => askAI(button.dataset.aiPrompt)));
    $('#settingsButton').addEventListener('click', openSettings); $$('[data-open-modal="settingsModal"]').forEach(button => button.addEventListener('click', openSettings));
    $('#railAvatar').addEventListener('click', openProfile);
    $('#profileForm').addEventListener('submit', saveProfile);
    $('[data-close-profile]').addEventListener('click', () => $('#profileModal').close());
    $('#logoutButton').addEventListener('click', logout);
    $('#settingsForm').addEventListener('submit', saveSettings); $('#testGithubButton').addEventListener('click', () => syncGithub().catch(error => toast(error.message, 'error'))); $('#syncButton').addEventListener('click', () => githubToken ? syncGithub().catch(error => toast(error.message, 'error')) : openSettings());
    $('#connectLocalDataFolder').addEventListener('click', connectLocalDataFolder); $('#syncLocalDataButton').addEventListener('click', () => syncLocalDataFolder(true).catch(error => toast(`Lokal datasynkronisering mislykkedes: ${error.message}`, 'error')));
    $('#importLocalDataButton').addEventListener('click', () => $('#importLocalDataInput').click()); $('#importLocalDataInput').addEventListener('change', event => importLocalData(event.target.files?.[0])); $('#downloadLocalDataButton').addEventListener('click', downloadLocalData);
    $('#chooseOneDriveFolder').addEventListener('click', chooseOneDriveFolder); $('#backupOneDriveButton').addEventListener('click', () => backupOneDrive(false)); $('#backupAllOneDriveButton').addEventListener('click', () => backupOneDrive(true));
    $('#adminButton').addEventListener('click', () => { renderAdminUsers(); $('#adminModal').showModal(); }); $('#createUserButton').addEventListener('click', generateAccessCode); $('#createWorkspaceGroupButton').addEventListener('click', createWorkspaceGroup); $('#exportDataButton').addEventListener('click', exportData);
    $('#copyCodeButton').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#generatedCode').textContent); toast('Adgangskode kopieret.'); } catch { toast('Markér og kopiér koden manuelt.'); } });
    $('#trashButton').addEventListener('click', () => { showingTrash = !showingTrash; activePageId = null; renderPages(); renderNote(); });
    $('#notebookMenuButton').addEventListener('click', togglePageTrash);
    $('#communitySearch').addEventListener('input', renderCommunity);
    $('#newChatButton').addEventListener('click', openChatCreator); $('#chatWorkspaceGroup').addEventListener('change', populateMemberPicker); $('#createChatButton').addEventListener('click', createChat); $('#chatSearch').addEventListener('input', renderChats);
    $('#messageForm').addEventListener('submit', event => { event.preventDefault(); sendMessage(); }); $('#messageInput').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } });
    $$('.rail-button[data-view]').forEach(button => button.addEventListener('click', () => switchView(button.dataset.view)));
    $('#mobileMenuButton').addEventListener('click', () => $('#notebooksPanel').classList.toggle('is-mobile-open'));
    $('[data-mobile-back]').addEventListener('click', () => { $('#pagesPanel').classList.remove('is-mobile-open'); $('#notebooksPanel').classList.add('is-mobile-open'); });
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'n') { event.preventDefault(); createPage(); }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#pagesPanel').classList.add('is-mobile-open'); $('#pageSearch').focus(); }
      if (event.key === 'Escape') closeMobilePanels();
    });
    window.addEventListener('beforeunload', () => {
      saveEditorBeforeLogout();
    });
  }

  bindEvents();
  setupPanelResizers();
  restoreLocalDataFolder().then(loadAdjacentDataFile);
  const sessionUser = sessionStorage.getItem(SESSION_USER_KEY);
  if (sessionUser && getUser(sessionUser)) { currentUser = getUser(sessionUser); $('#loginScreen').classList.add('is-hidden'); $('#appShell').classList.remove('is-hidden'); initialiseUserView(); }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
