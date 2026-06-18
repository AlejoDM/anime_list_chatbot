/* =============================================
 *  MODAL & SETTINGS
 *  API Key modal, settings dropdown
 * ============================================= */

import { getApiKey, saveApiKey, deleteApiKey } from './api.js';
import { showToast } from './ui.js';
import { showMascotSpeech } from './mascot.js';
import { STORAGE_KEY, state } from './config.js';

let apiModal = null;
let apiKeyInput = null;
let modalError = null;

/**
 * Show the API Key modal.
 */
export function showModal(errorMsg) {
  if (!apiModal) return;
  if (apiKeyInput) apiKeyInput.value = '';
  if (modalError) {
    if (errorMsg) {
      modalError.textContent = '⚠️ ' + errorMsg;
      modalError.style.display = 'block';
    } else {
      modalError.style.display = 'none';
    }
  }
  apiModal.classList.add('visible');
  setTimeout(() => apiKeyInput?.focus(), 300);
}

/**
 * Hide the API Key modal.
 */
export function hideModal() {
  if (apiModal) apiModal.classList.remove('visible');
}

/**
 * Initialize modal and settings dropdown event listeners.
 */
export function initModal() {
  apiModal = document.getElementById('api-modal');
  apiKeyInput = document.getElementById('api-key-input');
  modalError = document.getElementById('modal-error');

  // Save button
  document.getElementById('modal-save')?.addEventListener('click', () => {
    const key = apiKeyInput?.value.trim();
    if (!key) {
      showModalError('Ingresá una API Key válida, senpai~');
      return;
    }
    if (key.length < 20) {
      showModalError('Esa key parece muy corta... ¿seguro que la copiaste bien?');
      return;
    }
    saveApiKey(key);
    hideModal();
    showToast('¡API Key guardada con éxito! ✨', 'success');
    showMascotSpeech('¡Yatta! ¡Ya podemos chatear! (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧');
  });

  // Cancel button — always closes the modal
  document.getElementById('modal-cancel')?.addEventListener('click', () => {
    hideModal();
    if (!getApiKey()) {
      // Close the chat panel so the user isn't stuck with a broken chat
      const chatPanel = document.getElementById('chat-panel');
      if (chatPanel) chatPanel.classList.remove('open');
      state.chatOpen = false;
      showMascotSpeech('Cuando tengas tu key, ¡volvé a chatear! ✨');
    }
  });

  // Toggle key visibility (CSS-based to avoid password prompts)
  document.getElementById('toggle-key-vis')?.addEventListener('click', () => {
    if (!apiKeyInput) return;
    const btn = document.getElementById('toggle-key-vis');
    if (apiKeyInput.style.webkitTextSecurity === 'disc') {
      apiKeyInput.style.webkitTextSecurity = 'none';
      btn.textContent = '🙈';
    } else {
      apiKeyInput.style.webkitTextSecurity = 'disc';
      btn.textContent = '👁️';
    }
  });

  // Save on Enter
  apiKeyInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') document.getElementById('modal-save')?.click();
  });

  // --- Settings Dropdown ---
  const settingsDropdown = document.getElementById('settings-dropdown');

  document.getElementById('settings-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    settingsDropdown?.classList.toggle('show');
  });

  document.addEventListener('click', () => {
    settingsDropdown?.classList.remove('show');
  });

  document.getElementById('change-key-btn')?.addEventListener('click', () => {
    settingsDropdown?.classList.remove('show');
    showModal();
  });

  document.getElementById('delete-key-btn')?.addEventListener('click', () => {
    settingsDropdown?.classList.remove('show');
    deleteApiKey();
    showToast('API Key eliminada', 'warning');
    showMascotSpeech('Nyaa~ Se borró la key... (´;ω;`)');
    showModal();
  });

  document.getElementById('clear-chat-btn')?.addEventListener('click', () => {
    settingsDropdown?.classList.remove('show');
    localStorage.removeItem(STORAGE_KEY);
    const chatBox = document.getElementById('chat-box');
    if (chatBox) {
      chatBox.innerHTML = '<div class="message gemini">¡Chat limpio, senpai! ¿De qué quieres hablar ahora? (UwU)</div>';
    }
    showToast('Chat limpiado ✨', 'success');
    showMascotSpeech('¡Borrón y cuenta nueva! ✧(≖ ◡ ≖✿)');
  });
}

function showModalError(msg) {
  if (modalError) {
    modalError.textContent = '⚠️ ' + msg;
    modalError.style.display = 'block';
  }
}
