/* =============================================
 *  API KEY MANAGEMENT (BYOK)
 *  Save, load, delete API keys from localStorage
 * ============================================= */

import { API_KEY_STORAGE, MODEL } from './config.js';

export function getApiKey() {
  return localStorage.getItem(API_KEY_STORAGE);
}

export function saveApiKey(key) {
  localStorage.setItem(API_KEY_STORAGE, key.trim());
  updateKeyStatus(true);
}

export function deleteApiKey() {
  localStorage.removeItem(API_KEY_STORAGE);
  updateKeyStatus(false);
}

export function getApiUrl() {
  const key = getApiKey();
  return `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`;
}

export function updateKeyStatus(hasKey) {
  const el = document.getElementById('key-status');
  if (!el) return;
  if (hasKey) {
    el.className = 'key-status connected';
    el.innerHTML = '<span class="key-status-dot"></span> Conectado';
  } else {
    el.className = 'key-status disconnected';
    el.innerHTML = '<span class="key-status-dot"></span> Sin key';
  }
}
