if (!globalThis.__WGB_CONTENT_LOADED__) {
  globalThis.__WGB_CONTENT_LOADED__ = true;

// Chrome content scripts run as classic scripts; keep this file self-contained (no ES module imports).
function getComposer() {
  const selectors = [
    '[data-testid="conversation-compose-box-input"]',
    '[aria-label="Type a message"]',
    '[aria-label="Ketik pesan"]',
    'footer [contenteditable="true"][role="textbox"]',
    '[contenteditable="true"][data-tab]'
  ];
  return selectors.map((selector) => document.querySelector(selector)).find(Boolean) || null;
}

function setComposerText(element, text) {
  element.focus();
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(element);
  selection.removeAllRanges();
  selection.addRange(range);
  document.execCommand('insertText', false, text);
  element.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
}

async function waitFor(selectorFn, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = selectorFn();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Kolom pesan tidak ditemukan. Pastikan WhatsApp Web sudah selesai dimuat.');
}

function findGroupChatId(row) {
  // Prefer an explicit WhatsApp chat identifier. Private chats must never be
  // classified as groups based on display text, avatar labels, or message text.
  const directId = row.getAttribute('data-id') || row.querySelector('[data-id]')?.getAttribute('data-id');
  if (directId && directId.endsWith('@g.us')) return directId;

  const visited = new Set();
  function findGroupId(value, depth = 0) {
    if (!value || depth > 5 || (typeof value !== 'object' && typeof value !== 'function')) return null;
    if (visited.has(value)) return null;
    visited.add(value);

    if (typeof value._serialized === 'string' && value._serialized.endsWith('@g.us')) {
      return value._serialized;
    }
    if (value.id && typeof value.id === 'object') {
      if (typeof value.id._serialized === 'string' && value.id._serialized.endsWith('@g.us')) {
        return value.id._serialized;
      }
      if (value.id.server === 'g.us' && value.id.user) return value.id.user + '@g.us';
    }

    for (const key of ['chat', 'id', 'pendingProps', 'memoizedProps', 'children', 'props']) {
      try {
        const found = findGroupId(value[key], depth + 1);
        if (found) return found;
      } catch (_) {}
    }
    return null;
  }

  // React's internal chat model is not a public API and may change. Search
  // only the row's own React props/fiber and accept an exact @g.us identifier.
  const elements = [row, ...Array.from(row.querySelectorAll('*')).slice(0, 250)];
  for (const element of elements) {
    for (const key of Object.keys(element)) {
      if (key.startsWith('__reactProps

async function prepareGroup(name, text) {
  const rows = Array.from(document.querySelectorAll('[data-testid="cell-frame-container"], [role="listitem"]'));
  const row = rows.find((item) => {
    const title = item.querySelector('span[title], [dir="auto"][title]');
    return (title?.getAttribute('title') || title?.textContent || '').trim() === name;
  });
  if (!row) throw new Error('Grup "' + name + '" tidak ditemukan pada daftar chat yang sedang dimuat.');
  row.click();
  const composer = await waitFor(getComposer);
  setComposerText(composer, text);
  return { ok: true, prepared: true };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'WGB_GET_GROUPS') {
    sendResponse({ ok: true, groups: getGroupRows() });
    return false;
  }
  if (message?.type === 'WGB_PREPARE_GROUP') {
    prepareGroup(message.name, message.text)
      .then(sendResponse)
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }
  return false;
});

}
) || key.startsWith('__reactFiber

async function prepareGroup(name, text) {
  const rows = Array.from(document.querySelectorAll('[data-testid="cell-frame-container"], [role="listitem"]'));
  const row = rows.find((item) => {
    const title = item.querySelector('span[title], [dir="auto"][title]');
    return (title?.getAttribute('title') || title?.textContent || '').trim() === name;
  });
  if (!row) throw new Error('Grup "' + name + '" tidak ditemukan pada daftar chat yang sedang dimuat.');
  row.click();
  const composer = await waitFor(getComposer);
  setComposerText(composer, text);
  return { ok: true, prepared: true };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'WGB_GET_GROUPS') {
    sendResponse({ ok: true, groups: getGroupRows() });
    return false;
  }
  if (message?.type === 'WGB_PREPARE_GROUP') {
    prepareGroup(message.name, message.text)
      .then(sendResponse)
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }
  return false;
});

}
) ||
          key.startsWith('__reactInternalInstance

async function prepareGroup(name, text) {
  const rows = Array.from(document.querySelectorAll('[data-testid="cell-frame-container"], [role="listitem"]'));
  const row = rows.find((item) => {
    const title = item.querySelector('span[title], [dir="auto"][title]');
    return (title?.getAttribute('title') || title?.textContent || '').trim() === name;
  });
  if (!row) throw new Error('Grup "' + name + '" tidak ditemukan pada daftar chat yang sedang dimuat.');
  row.click();
  const composer = await waitFor(getComposer);
  setComposerText(composer, text);
  return { ok: true, prepared: true };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'WGB_GET_GROUPS') {
    sendResponse({ ok: true, groups: getGroupRows() });
    return false;
  }
  if (message?.type === 'WGB_PREPARE_GROUP') {
    prepareGroup(message.name, message.text)
      .then(sendResponse)
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }
  return false;
});

}
)) {
        const found = findGroupId(element[key]);
        if (found) return found;
      }
    }
  }
  return null;
}

function getGroupRows() {
  const rows = Array.from(document.querySelectorAll('[data-testid="cell-frame-container"]'));
  const groups = new Map();
  for (const row of rows) {
    const chatId = findGroupChatId(row);
    if (!chatId) continue;
    const titleNode = row.querySelector('[data-testid="cell-frame-title"], span[title], [dir="auto"][title]');
    const name = (titleNode?.getAttribute('title') || titleNode?.textContent || '').trim();
    if (name) groups.set(chatId, { name, id: chatId });
  }
  return Array.from(groups.values()).sort((a, b) => a.name.localeCompare(b.name));
}

async function prepareGroup(name, text) {
  const rows = Array.from(document.querySelectorAll('[data-testid="cell-frame-container"], [role="listitem"]'));
  const row = rows.find((item) => {
    const title = item.querySelector('span[title], [dir="auto"][title]');
    return (title?.getAttribute('title') || title?.textContent || '').trim() === name;
  });
  if (!row) throw new Error('Grup "' + name + '" tidak ditemukan pada daftar chat yang sedang dimuat.');
  row.click();
  const composer = await waitFor(getComposer);
  setComposerText(composer, text);
  return { ok: true, prepared: true };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'WGB_GET_GROUPS') {
    sendResponse({ ok: true, groups: getGroupRows() });
    return false;
  }
  if (message?.type === 'WGB_PREPARE_GROUP') {
    prepareGroup(message.name, message.text)
      .then(sendResponse)
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }
  return false;
});

}
