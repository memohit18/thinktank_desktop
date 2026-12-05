const $ = (id) => document.getElementById(id);

let currentPayload = null;

async function loadSettings() {
  const stored = await chrome.storage.sync.get(['apiBase', 'accessToken']);
  $('apiBase').value = stored.apiBase || 'http://localhost:3303';
  $('accessToken').value = stored.accessToken || '';
}

async function saveSettings() {
  await chrome.storage.sync.set({
    apiBase: $('apiBase').value.trim(),
    accessToken: $('accessToken').value.trim(),
  });
}

function setStatus(message, kind) {
  const el = $('status');
  el.textContent = message || '';
  el.className = kind === 'err' ? 'err' : kind === 'ok' ? 'ok' : 'muted';
}

function fillPreview(payload) {
  currentPayload = payload;
  $('title').value = payload.title || '';
  $('company').value = payload.companyName || '';
  $('location').value = payload.locationText || '';
  $('description').value = payload.descriptionText || '';
}

async function ensureContentScript(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js'],
    });
  } catch {
    /* page may already have it, or host not permitted */
  }
}

async function requestExtract(tabId) {
  try {
    return await chrome.tabs.sendMessage(tabId, { type: 'VEYRON_EXTRACT_JOB' });
  } catch {
    return null;
  }
}

async function extractFromActiveTab() {
  setStatus('Extracting…');
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    setStatus('No active tab', 'err');
    return;
  }

  let response = await requestExtract(tab.id);
  if (!response) {
    await ensureContentScript(tab.id);
    response = await requestExtract(tab.id);
  }

  if (!response) {
    setStatus(
      'Open a supported job detail page (LinkedIn / Naukri / Instahyre / Indeed), then try again.',
      'err',
    );
    return;
  }
  if (!response?.ok) {
    setStatus(response?.error || 'Extraction failed', 'err');
    return;
  }
  fillPreview(response.payload);
  setStatus(`Ready · ${response.payload.platformKey}`, 'ok');
}

async function sendToVeyron() {
  if (!currentPayload) {
    setStatus('Extract a job first', 'err');
    return;
  }
  await saveSettings();
  const apiBase = $('apiBase').value.trim().replace(/\/$/, '');
  const token = $('accessToken').value.trim();
  if (!apiBase || !token) {
    setStatus('API base and access token are required', 'err');
    return;
  }
  $('send').disabled = true;
  setStatus('Importing…');
  try {
    const res = await fetch(`${apiBase}/job-agent/jobs/ingest/extension`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(currentPayload),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg =
        body?.message ||
        (Array.isArray(body?.message) ? body.message.join(', ') : null) ||
        body?.error ||
        `HTTP ${res.status}`;
      throw new Error(typeof msg === 'string' ? msg : `HTTP ${res.status}`);
    }
    const ingestStatus = body?.data?.ingestStatus || 'imported';
    setStatus(`Success · ${ingestStatus}. Open Career → Jobs in Veyron.`, 'ok');
  } catch (error) {
    setStatus(error?.message || 'Import failed', 'err');
  } finally {
    $('send').disabled = false;
  }
}

$('extract').addEventListener('click', () => {
  void extractFromActiveTab();
});
$('send').addEventListener('click', () => {
  void sendToVeyron();
});

void loadSettings().then(() => extractFromActiveTab());
