/* =============================================
 *  UI UTILITIES
 *  Toast, chat toggle, badge notifications
 * ============================================= */

import { state } from './config.js';
import { getApiKey } from './api.js';
import { showMascotSpeech } from './mascot.js';

let onChatOpenCallback = null;

/**
 * Register a callback for when the chat is opened for the first time.
 */
export function onFirstChatOpen(callback) {
  onChatOpenCallback = callback;
}

/**
 * Show a toast notification.
 */
export function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

/**
 * Notify the chat badge (when sidebar is closed and a message arrives).
 */
export function notifyBadge() {
  if (!state.chatOpen) {
    const badge = document.querySelector('#chat-toggle .badge');
    if (badge) badge.classList.add('show');
  }
}

/**
 * Initialize the chat toggle button.
 */
export function initChatToggle() {
  const sidebar = document.querySelector('.chat-sidebar');
  const toggleBtn = document.getElementById('chat-toggle');
  if (!sidebar || !toggleBtn) return;

  // Start collapsed
  sidebar.classList.add('collapsed');
  state.chatOpen = false;

  toggleBtn.addEventListener('click', () => {
    state.chatOpen = !state.chatOpen;

    if (state.chatOpen) {
      sidebar.classList.remove('collapsed');
      toggleBtn.classList.add('active');
      toggleBtn.innerHTML = '✕<span class="badge" id="chat-badge"></span>';

      // Clear badge
      const badge = toggleBtn.querySelector('.badge');
      if (badge) badge.classList.remove('show');

      // First time opening? Check for API key
      if (!state.hasOpenedChatBefore) {
        state.hasOpenedChatBefore = true;
        if (!getApiKey() && onChatOpenCallback) {
          onChatOpenCallback();
        } else {
          showMascotSpeech('¡Ohayou, Senpai! (=^・ω・^=)');
        }
      }
    } else {
      sidebar.classList.add('collapsed');
      toggleBtn.classList.remove('active');
      toggleBtn.innerHTML = '💬<span class="badge" id="chat-badge"></span>';
    }
  });
}
