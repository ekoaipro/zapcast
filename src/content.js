(() => {
  if (globalThis.__WGB_CONTENT_LOADED__) return;
  globalThis.__WGB_CONTENT_LOADED__ = true;

  const ROW_SELECTOR = [
    '[data-testid="cell-frame-container"]',
    '[data-testid*="cell-frame"]',
    '[role="listitem"]',
    '[role="row"]'
  ].join(',');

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

  function getRowTitle(row) {
    const node = row.querySelector(
      '[data-testid="cell-frame-title"], span[title], [dir="auto"][title], [dir="auto"]'
    );
    return (node?.getAttribute('title') || node?.textContent || '').trim();
  }

  function findGroupChatId(row) {
    const elements = [row, ...Array.from(row.querySelectorAll('*')).slice(0, 350)];
    for (const element of elements) {
      for (const attribute of ['data-id', 'data-chat-id', 'data-jid']) {
        const value = element.getAttribute?.(attribute);
        if (typeof value === 'string' && value.endsWith('@g.us')) return value;
      }
    }

    const queue = [];
    for (const element of elements) {
      for (const key of Object.keys(element)) {
        if (key.startsWith('__reactProps$') ||
            key.startsWith('__reactFiber$') ||
            key.startsWith('__reactInternalInstance$')) {
          queue.push(element[key]);
        }
      }
    }

    const visited = new WeakSet();
    let inspected = 0;
    while (queue.length && inspected < 3000) {
      const value = queue.shift();
      if (!value || typeof value !== 'object' || visited.has(value)) continue;
      visited.add(value);
      inspected += 1;

      if (typeof value._serialized === 'string' && value._serialized.endsWith('@g.us')) {
        return value._serialized;
      }
      if (typeof value.jid === 'string' && value.jid.endsWith('@g.us')) return value.jid;
      if (typeof value.chatId === 'string' && value.chatId.endsWith('@g.us')) return value.chatId;
      if (value.server === 'g.us' && value.user) return String(value.user) + '@g.us';

      for (const key of Object.keys(value)) {
        if (key === 'stateNode' || key === 'return' || key === 'alternate' ||
            key === '_owner' || key === 'containerInfo') continue;
        let child;
        try { child = value[key]; } catch (_) { continue; }
        if (child && typeof child === 'object') queue.push(child);
      }
    }
    return null;
  }

  function getChatRows() {
    const rows = Array.from(document.querySelectorAll(ROW_SELECTOR));
    return rows.filter((row) => getRowTitle(row));
  }

  function getGroupRows() {
    const groups = new Map();
    for (const row of getChatRows()) {
      const id = findGroupChatId(row);
      if (!id) continue;
      const name = getRowTitle(row);
      if (name) groups.set(id, { name, id });
    }
    return Array.from(groups.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  function setComposerText(element, text) {
    element.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(element);
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand('insertText', false, text);
    element.dispatchEvent(new InputEvent('input', {
      bubbles: true,
      inputType: 'insertText',
      data: text
    }));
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

  async function prepareGroup(name, text) {
    const row = getChatRows().find((item) => getRowTitle(item) === name);
    if (!row) throw new Error('Grup "' + name + '" tidak ditemukan pada daftar chat yang sedang dimuat.');
    row.click();
    const composer = await waitFor(getComposer);
    setComposerText(composer, text);
    return { ok: true, prepared: true };
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'WGB_GET_GROUPS') {
      const rows = getChatRows();
      sendResponse({
        ok: true,
        groups: getGroupRows(),
        diagnostics: { chatRows: rows.length, pageReady: document.readyState === 'complete' || document.readyState === 'interactive' }
      });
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
})();
