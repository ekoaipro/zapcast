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

function getGroupRows() {
  const rows = Array.from(document.querySelectorAll('[data-testid="cell-frame-container"], [role="listitem"]'));
  const groups = new Map();
  for (const row of rows) {
    const marker = row.querySelector('[data-icon*="group"], [data-testid*="group"]') ||
      Array.from(row.querySelectorAll('[aria-label], [title]')).find((node) =>
        /group|grup|kelompok/i.test((node.getAttribute('aria-label') || '') + ' ' + (node.getAttribute('title') || ''))
      );
    if (!marker) continue;
    const titleNode = row.querySelector('span[title], [dir="auto"][title]');
    const name = (titleNode?.getAttribute('title') || titleNode?.textContent || '').trim();
    if (name) groups.set(name, { name });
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
