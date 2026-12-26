import { getComposer, setComposerText, waitFor } from './whatsapp-dom.js';

function getGroupRows() {
  const rows = Array.from(document.querySelectorAll('[data-testid="cell-frame-container"], [role="listitem"]'));
  const groups = new Map();
  for (const row of rows) {
    const groupMarker = row.querySelector('[data-icon="default-group"], [data-icon*="group"]') ||
      Array.from(row.querySelectorAll('[aria-label], [title]')).find((node) => /group|grup/i.test((node.getAttribute('aria-label') || '') + ' ' + (node.getAttribute('title') || ''));
    if (!groupMarker) continue;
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
  if (!row) throw new Error('Grup "' + name + '" tidak ditemukan di daftar chat. Muat ulang daftar chat WhatsApp.');
  row.click();
  const composer = await waitFor(() => getComposer(document), 20000);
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
