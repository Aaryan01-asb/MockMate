const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const TOKEN_KEY = 'mockmate_auth_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function authFetch(url, options = {}) {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return fetch(url, { ...options, headers });
}

async function parseResponse(res) {
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed with status ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function checkHealth() {
  const res = await authFetch(`${API_URL}/api/health`);
  return parseResponse(res);
}

export async function uploadResume(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await authFetch(`${API_URL}/api/resume`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse(res);
}

export async function getOpeningQuestion({ resumeText, category, tags, durationMin, interviewer = 'aria' }) {
  const res = await authFetch(`${API_URL}/api/questions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resumeText, category, tags, durationMin, interviewer }),
  });
  return parseResponse(res);
}

export async function synthesizeSpeech({ text, interviewer = 'aria' }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 16000);
  try {
    const res = await authFetch(`${API_URL}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, interviewer }),
      signal: controller.signal,
    });
    return parseResponse(res);
  } finally {
    clearTimeout(timer);
  }
}

export async function evaluateTurn(payload) {
  const res = await authFetch(`${API_URL}/api/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function saveSession(payload) {
  const res = await authFetch(`${API_URL}/api/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function getSession(sessionId) {
  const res = await authFetch(`${API_URL}/api/sessions/${encodeURIComponent(sessionId)}`);
  return parseResponse(res);
}

export async function claimSession(sessionId) {
  const res = await authFetch(`${API_URL}/api/sessions/${encodeURIComponent(sessionId)}/claim`, {
    method: 'POST',
  });
  return parseResponse(res);
}

export async function deleteSession(sessionId) {
  const res = await authFetch(`${API_URL}/api/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
  });
  return parseResponse(res);
}

export async function analyzeResumeAts({ file, resumeText, targetRole }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  try {
    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      if (targetRole) formData.append('targetRole', targetRole);
      const res = await authFetch(`${API_URL}/api/resume/ats-analyze`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      return parseResponse(res);
    }

    const res = await authFetch(`${API_URL}/api/resume/ats-analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText, targetRole }),
      signal: controller.signal,
    });
    return parseResponse(res);
  } finally {
    clearTimeout(timer);
  }
}

export async function improveResume({
  resumeText,
  targetRole,
  missingKeywords = [],
  improvements = [],
  analysisId = null,
}) {
  const res = await authFetch(`${API_URL}/api/resume/improve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      resumeText,
      targetRole,
      missingKeywords,
      improvements,
      analysisId,
    }),
  });
  return parseResponse(res);
}

export async function register({ email, password, name }) {
  const res = await authFetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name }),
  });
  return parseResponse(res);
}

export async function login({ email, password }) {
  const res = await authFetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseResponse(res);
}

export async function getMe() {
  const res = await authFetch(`${API_URL}/api/auth/me`);
  return parseResponse(res);
}

export async function deleteAccount() {
  const res = await authFetch(`${API_URL}/api/auth/account`, {
    method: 'DELETE',
  });
  return parseResponse(res);
}

export async function getHistory() {
  const res = await authFetch(`${API_URL}/api/history`);
  return parseResponse(res);
}

export async function getAtsReport(id) {
  const res = await authFetch(`${API_URL}/api/resume/ats/${encodeURIComponent(id)}`);
  return parseResponse(res);
}

export async function deleteAtsReport(id) {
  const res = await authFetch(`${API_URL}/api/resume/ats/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return parseResponse(res);
}
