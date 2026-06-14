/* =============================================
 *  MAIN (Entry Point)
 *  Initialize all modules on DOMContentLoaded
 * ============================================= */

import { getApiKey, updateKeyStatus } from './api.js';
import { fetchAiringAnime } from './anime.js';
import { initChat } from './chat.js';
import { initMascot } from './mascot.js';
import { initModal, showModal } from './modal.js';
import { initChatToggle, onFirstChatOpen } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Init all modules
  initMascot();
  initModal();
  initChat();
  initChatToggle();

  // 2. Fetch anime grid (by day)
  fetchAiringAnime();

  // 3. Update API key status
  updateKeyStatus(!!getApiKey());

  // 4. When chat opens for first time → show modal if no key
  onFirstChatOpen(() => {
    showModal('Necesitás una API Key para chatear. ¡Es gratis!');
  });
});
