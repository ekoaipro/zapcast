const $ = (id) => document.getElementById(id);
let detectedGroups = [];
let queue = [];
let queueIndex = -1;

async function whatsappTab() {
  const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
  return tabs[0] || null;
}

async function sendToWhatsApp(message) {
  const tab = await whatsappTab();
  if (!tab?.id) throw new Error('Buka WhatsApp Web dan login terlebih dahulu.');
  return chrome.tabs.sendMessage(tab.id, message);
}

function renderGroups(filter = '') {
  const query = filter.trim().toLocaleLowerCase();
  const visible = detectedGroups.filter((group) => group.name.toLocaleLowerCase().includes(query));
  $('groups').replaceChildren();
  if (!visible.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = detectedGroups.length ? 'Tidak ada grup yang cocok.' : 'Belum ada grup terdeteksi.';
    $('groups').append(li);
  }
  for (const group of visible) {
    const li = document.createElement('li');
    const label = document.createElement('label');
    label.className = 'group-item';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = group.name;
    checkbox.checked = queue.some((item) => item.name === group.name);
    checkbox.addEventListener('change', updateSelectedCount);
    const name = document.createElement('span');
    name.textContent = group.name;
    label.append(checkbox, name);
    li.append(label);
    $('groups').append(li);
  }
  $('count').textContent = detectedGroups.length + ' grup terdeteksi';
  updateSelectedCount();
}

function selectedNames() {
  return Array.from($('groups').querySelectorAll('input[type="checkbox"]:checked')).map((input) => input.value);
}

function updateSelectedCount() {
  const count = selectedNames().length;
  $('selected-count').textContent = count + ' dipilih';
  $('select-all').checked = detectedGroups.length > 0 && count === detectedGroups.length;
}

async function prepareCurrent() {
  const group = queue[queueIndex];
  if (!group) return;
  $('status').textContent = 'Membuka grup: ' + group.name;
  const result = await sendToWhatsApp({ type: 'WGB_PREPARE_GROUP', name: group.name, text: $('message').value });
  if (!result?.ok) throw new Error(result?.error || 'Pesan gagal disiapkan.');
  $('progress').textContent = (queueIndex + 1) + ' / ' + queue.length;
  $('status').textContent = 'Pesan sudah disiapkan di grup "' + group.name + '". Periksa lalu klik Kirim di WhatsApp.';
  $('next').disabled = queueIndex >= queue.length - 1;
}

$('scan').addEventListener('click', async () => {
  $('status').textContent = 'Memindai daftar chat WhatsApp...';
  try {
    const result = await sendToWhatsApp({ type: 'WGB_GET_GROUPS' });
    detectedGroups = result.groups || [];
    queue = [];
    queueIndex = -1;
    renderGroups($('search').value);
    $('status').textContent = detectedGroups.length
      ? 'Grup terdeteksi. Pilih grup tujuan Anda.'
      : 'Belum ada grup terdeteksi. Pastikan daftar chat WhatsApp sudah dimuat.';
  } catch (error) { $('status').textContent = error.message; }
});

$('search').addEventListener('input', () => renderGroups($('search').value));
$('select-all').addEventListener('change', (event) => {
  $('groups').querySelectorAll('input[type="checkbox"]').forEach((input) => { input.checked = event.target.checked; });
  updateSelectedCount();
});

$('prepare').addEventListener('click', async () => {
  const names = selectedNames();
  const message = $('message').value.trim();
  if (!names.length) { $('status').textContent = 'Pilih minimal satu grup.'; return; }
  if (!message) { $('status').textContent = 'Tulis pesan terlebih dahulu.'; return; }
  queue = names.map((name) => ({ name }));
  queueIndex = 0;
  try { await prepareCurrent(); }
  catch (error) { $('status').textContent = error.message; }
});

$('next').addEventListener('click', async () => {
  if (queueIndex >= queue.length - 1) return;
  queueIndex += 1;
  try { await prepareCurrent(); }
  catch (error) { $('status').textContent = error.message; }
});
$('options').addEventListener('click', () => chrome.runtime.openOptionsPage());
