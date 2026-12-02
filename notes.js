const lockEl = document.getElementById('notes-lock');
const appEl = document.getElementById('notes-app');
const loginForm = document.getElementById('notes-login-form');
const passInput = document.getElementById('notes-passcode');
const togglePassBtn = document.getElementById('notes-toggle-pass');
const authErr = document.getElementById('notes-auth-error');
const addForm = document.getElementById('notes-add-form');
const textInput = document.getElementById('notes-text');
const statusEl = document.getElementById('notes-status');
const listEl = document.getElementById('notes-list');
const logoutBtn = document.getElementById('notes-logout');

const api = async (method, body, query = '') => {
  const res = await fetch(`/api/notes${query}`, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
};

const showApp = (unlocked) => {
  lockEl.hidden = unlocked;
  appEl.hidden = !unlocked;
  if (unlocked) textInput.focus();
  else passInput.focus();
};

const renderNotes = (notes = []) => {
  listEl.replaceChildren();
  if (!notes.length) {
    const empty = document.createElement('p');
    empty.className = 'notes-empty';
    empty.textContent = 'No notes yet.';
    listEl.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment();
  for (const note of notes) {
    const card = document.createElement('article');
    card.className = 'notes-card note-item';

    const text = document.createElement('p');
    text.className = 'note-text';
    text.textContent = note.text;

    const meta = document.createElement('div');
    meta.className = 'note-meta';

    const time = document.createElement('span');
    time.className = 'note-time';
    time.textContent = new Date(note.createdAt).toLocaleString();

    const actions = document.createElement('div');
    actions.className = 'note-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'note-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.addEventListener('click', async () => {
      await navigator.clipboard.writeText(note.text).catch(() => {});
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'note-btn note-btn-del';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', async () => {
      const { ok, status, data } = await api('DELETE', null, `?id=${encodeURIComponent(note.id)}`);
      if (status === 401) return showApp(false);
      if (ok) renderNotes(data.notes);
    });

    actions.append(copyBtn, delBtn);
    meta.append(time, actions);
    card.append(text, meta);
    frag.appendChild(card);
  }
  listEl.appendChild(frag);
};

togglePassBtn?.addEventListener('click', () => {
  const show = passInput.type === 'password';
  passInput.type = show ? 'text' : 'password';
  togglePassBtn.setAttribute('aria-pressed', show ? 'true' : 'false');
  togglePassBtn.setAttribute('aria-label', show ? 'Hide passcode' : 'Show passcode');
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authErr.hidden = true;
  const { ok, data } = await api('POST', { action: 'login', passcode: passInput.value });
  passInput.value = '';
  passInput.type = 'password';
  togglePassBtn?.setAttribute('aria-pressed', 'false');
  if (!ok) {
    authErr.textContent = data.error || 'Unlock failed.';
    authErr.hidden = false;
    return;
  }
  showApp(true);
  const list = await api('GET');
  if (list.ok) renderNotes(list.data.notes);
});

addForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = textInput.value.trim();
  if (!text) return;
  statusEl.textContent = 'Saving...';
  const { ok, status, data } = await api('POST', { text });
  if (status === 401) return showApp(false);
  if (ok) {
    textInput.value = '';
    statusEl.textContent = 'Saved';
    renderNotes(data.notes);
    setTimeout(() => { statusEl.textContent = ''; }, 1500);
  } else {
    statusEl.textContent = data.error || 'Save failed.';
  }
});

textInput.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') addForm.requestSubmit();
});

logoutBtn.addEventListener('click', async () => {
  await api('POST', { action: 'logout' });
  listEl.replaceChildren();
  showApp(false);
});

(async () => {
  const { ok, data } = await api('GET');
  if (ok) {
    showApp(true);
    renderNotes(data.notes);
  } else {
    showApp(false);
  }
})();
