const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const protocol = typeof window !== 'undefined' ? window.location.protocol : 'http:';
const wsProtocol = protocol === 'https:' ? 'wss:' : 'ws:';
const host = typeof window !== 'undefined' ? window.location.host : 'localhost:8088';

export const API_BASE_URL = import.meta.env.VITE_API_URL || (isLocalhost ? 'http://localhost:8088/api/v1' : `${protocol}//${host}/api/v1`);
export const WS_BASE_URL = import.meta.env.VITE_WS_URL || (isLocalhost ? 'ws://localhost:8088/api/v1' : `${wsProtocol}//${host}/api/v1`);

function syncAuthHeaders(res, parsedData, usedAuthToken) {
  if (typeof window === 'undefined') return;

  const refreshed = res.headers?.get('X-Refreshed-Token');
  if (refreshed) {
    localStorage.setItem('vipharma_token', refreshed);
    window.dispatchEvent(new CustomEvent('vipharma:token-refreshed', { detail: { token: refreshed } }));
  }

  if (res.status === 401 && usedAuthToken) {
    const message = parsedData?.message || 'Sesi workstation Anda telah berakhir. Silakan scan QR ulang untuk masuk kembali.';
    window.dispatchEvent(new CustomEvent('vipharma:session-expired', {
      detail: { code: parsedData?.code || 'SESSION_EXPIRED', message },
    }));
  }
}

async function safeJson(res, usedAuthToken = false) {
  const text = await res.text();
  let parsed = null;
  try {
    parsed = JSON.parse(text);
  } catch {
    syncAuthHeaders(res, null, usedAuthToken);
    if (!res.ok) {
      throw new Error(`API Error ${res.status}: Route backend tidak ditemukan di port ini. Pastikan Caddy me-reverse_proxy /api/* ke port 8088.`);
    }
    throw new Error('Respons backend bukan format JSON yang valid');
  }
  syncAuthHeaders(res, parsed, usedAuthToken);
  return parsed;
}

export async function apiRequest(endpoint, options = {}, token, branchId) {
  const latestToken = (typeof window !== 'undefined' ? localStorage.getItem('vipharma_token') : null) || token;
  const headers = {
    'Content-Type': 'application/json',
    ...(latestToken ? { Authorization: `Bearer ${latestToken}` } : {}),
    ...(branchId ? { 'X-Branch-Id': branchId } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await safeJson(res, Boolean(latestToken));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || `Permintaan gagal (${res.status})`);
  }

  return data.data;
}

export async function generateQRSession() {
  const res = await fetch(`${API_BASE_URL}/auth/qr/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await safeJson(res, false);
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Gagal membuat sesi QR');
  }
  return data.data;
}

export async function checkQRSessionStatus(sessionId) {
  const res = await fetch(`${API_BASE_URL}/auth/qr/status/${sessionId}`);
  const data = await safeJson(res, false);
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Gagal memeriksa status sesi QR');
  }
  return data.data;
}

export async function selectBranch(sessionId, branchId) {
  const res = await fetch(`${API_BASE_URL}/auth/qr/select-branch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, branch_id: branchId }),
  });
  const data = await safeJson(res, false);
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Gagal memilih cabang');
  }
  return data.data;
}

export async function checkWorkstation(token) {
  return apiRequest('/workstation/current', { method: 'GET' }, token);
}

export async function getBranchDetail(branchId, token) {
  return apiRequest(`/branches/${branchId}`, { method: 'GET' }, token);
}
