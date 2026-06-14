/* =============================================
 *  CONFIG
 *  Constants and shared application state
 * ============================================= */

export const MODEL = 'gemini-2.5-flash';
export const STORAGE_KEY = 'otaku_chat_v2';
export const API_KEY_STORAGE = 'otaku_api_key';

// Shared state
export const state = {
  currentSeasonAnime: [],
  isThinking: false,
  chatOpen: false,
  hasOpenedChatBefore: false,
};

// Day translations & emoji mapping
export const DAY_CONFIG = {
  'Mondays':    { name: 'Lunes',     emoji: '🌙', order: 1 },
  'Tuesdays':   { name: 'Martes',    emoji: '🔥', order: 2 },
  'Wednesdays': { name: 'Miércoles', emoji: '⚡', order: 3 },
  'Thursdays':  { name: 'Jueves',    emoji: '🌊', order: 4 },
  'Fridays':    { name: 'Viernes',   emoji: '🎉', order: 5 },
  'Saturdays':  { name: 'Sábado',    emoji: '✨', order: 6 },
  'Sundays':    { name: 'Domingo',   emoji: '☀️', order: 7 },
};
