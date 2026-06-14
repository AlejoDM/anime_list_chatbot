/* =============================================
 *  MASCOT (Neko-chan)
 *  State management, speech, click interactions
 * ============================================= */

let mascotEl = null;
let speechEl = null;
let speechTimeout = null;

const MASCOT_PHRASES = [
  'Nyaa~ (=^・ω・^=)',
  '¡Preguntame algo, senpai!',
  '¡Los animes de esta temporada están sugoi!',
  'UwU ¿Necesitás una recomendación?',
  '¡Neko power! ✧(≖ ◡ ≖✿)',
  '¿Sabías que veo 20 animes por temporada? (⌐■_■)',
  '*ronronea* Nyaaa~',
  '¡Ganbatte, senpai! ᕦ(ò_óˇ)ᕤ',
  '¡alejodm-chan es el mejor creador! UwU',
  'Nyaa~ ¡Esta app es kawaii gracias a alejodm-chan!',
];

/**
 * Show a speech bubble above the mascot.
 */
export function showMascotSpeech(text) {
  if (!speechEl) return;
  clearTimeout(speechTimeout);
  speechEl.textContent = text;
  speechEl.classList.add('show');
  speechTimeout = setTimeout(() => {
    speechEl.classList.remove('show');
  }, 3000);
}

/**
 * Set the mascot animation state.
 * @param {'idle'|'thinking'|'celebrate'} newState
 */
export function setMascotState(newState) {
  if (!mascotEl) return;
  mascotEl.classList.remove('thinking', 'celebrate');
  if (newState === 'thinking') {
    mascotEl.classList.add('thinking');
  } else if (newState === 'celebrate') {
    mascotEl.classList.add('celebrate');
    setTimeout(() => mascotEl.classList.remove('celebrate'), 600);
  }
}

/**
 * Initialize mascot DOM references and click interaction.
 */
export function initMascot() {
  mascotEl = document.getElementById('mascot');
  speechEl = document.getElementById('mascot-speech');

  if (mascotEl) {
    mascotEl.addEventListener('click', () => {
      const phrase = MASCOT_PHRASES[Math.floor(Math.random() * MASCOT_PHRASES.length)];
      showMascotSpeech(phrase);
      setMascotState('celebrate');
    });
  }
}
