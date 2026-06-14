/* =============================================
 *  ANIME
 *  Fetch from Jikan API, render grouped by day,
 *  Detail modal with trailer & AnimeFLV link
 * ============================================= */

import { state, DAY_CONFIG } from './config.js';
import { getApiKey, getApiUrl } from './api.js';

// Store anime data by mal_id for quick lookup
const animeMap = new Map();

/**
 * Fetch currently airing anime from Jikan API and render grouped by day.
 */
export async function fetchAiringAnime() {
  const container = document.getElementById('anime-container');
  if (!container) return;

  // Show loading
  container.innerHTML = `
    <div class="anime-loading">
      <div class="spinner"></div>
      <p>Cargando animes de la temporada...</p>
    </div>
  `;

  try {
    const response = await fetch('https://api.jikan.moe/v4/seasons/now?limit=25');
    const result = await response.json();
    state.currentSeasonAnime = result.data || [];

    // Index by mal_id
    animeMap.clear();
    state.currentSeasonAnime.forEach(a => animeMap.set(a.mal_id, a));

    renderAnimeByDay(container, state.currentSeasonAnime);
  } catch (error) {
    console.error('Error fetching anime:', error);
    container.innerHTML = `
      <div class="anime-error">
        <p>Error al cargar el anime, gomen ne... (╥_╥)</p>
        <p style="font-size: 0.8rem; margin-top: 8px; color: #6e7681;">Intentá recargar la página</p>
      </div>
    `;
  }
}

/**
 * Group anime by broadcast day and render sections.
 */
function renderAnimeByDay(container, animeList) {
  const groups = {};
  const noDay = [];

  animeList.forEach(anime => {
    const day = anime.broadcast?.day;
    if (day && DAY_CONFIG[day]) {
      if (!groups[day]) groups[day] = [];
      groups[day].push(anime);
    } else {
      noDay.push(anime);
    }
  });

  const sortedDays = Object.keys(groups).sort(
    (a, b) => DAY_CONFIG[a].order - DAY_CONFIG[b].order
  );

  container.innerHTML = '';

  sortedDays.forEach(day => {
    const config = DAY_CONFIG[day];
    const section = createDaySection(config.name, config.emoji, groups[day]);
    container.appendChild(section);
  });

  if (noDay.length > 0) {
    const section = createDaySection('Sin día asignado', '📌', noDay);
    container.appendChild(section);
  }

  // Attach click handlers to all cards
  container.querySelectorAll('.anime-card[data-mal-id]').forEach(card => {
    card.addEventListener('click', () => {
      const malId = parseInt(card.dataset.malId);
      const anime = animeMap.get(malId);
      if (anime) showAnimeDetail(anime);
    });
  });
}

/**
 * Create a day section DOM element with its anime grid.
 */
function createDaySection(dayName, emoji, animeList) {
  const section = document.createElement('div');
  section.className = 'day-section';

  section.innerHTML = `
    <div class="day-header">
      <span class="day-emoji">${emoji}</span>
      <h2>${dayName}</h2>
      <span class="day-count">${animeList.length} anime${animeList.length !== 1 ? 's' : ''}</span>
    </div>
    <div class="anime-grid">
      ${animeList.map(anime => createAnimeCard(anime)).join('')}
    </div>
  `;

  return section;
}

/**
 * Generate HTML string for a single anime card.
 */
function createAnimeCard(anime) {
  const title = escapeHtml(anime.title);
  const score = anime.score || 'N/A';
  const type = anime.type || '?';
  const imageUrl = anime.images?.jpg?.image_url || '';

  return `
    <div class="anime-card" data-mal-id="${anime.mal_id}" title="${title}">
      <img src="${imageUrl}" alt="${title}" loading="lazy">
      <div class="anime-info">
        <div class="anime-title">${title}</div>
        <div class="anime-meta">
          <span>⭐ ${score}</span>
          <span>${type}</span>
        </div>
      </div>
    </div>
  `;
}

// =============================================
//  ANIME DETAIL MODAL
// =============================================

// Cache for translated synopses (mal_id -> spanish text)
const translationCache = new Map();

/**
 * Translate synopsis to Spanish using Gemini API.
 */
async function translateSynopsis(malId, englishText) {
  // Check cache first
  if (translationCache.has(malId)) {
    return translationCache.get(malId);
  }

  const apiKey = getApiKey();
  if (!apiKey || !englishText) return englishText;

  try {
    const response = await fetch(getApiUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: englishText }] }],
        systemInstruction: { parts: [{ text: 
          'Eres un traductor profesional. Traduce el siguiente texto del inglés al español de forma natural y fluida. Solo devuelve la traducción, sin explicaciones ni comentarios adicionales. Mantén los nombres propios sin traducir.'
        }] }
      })
    });

    const data = await response.json();
    if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
      const translated = data.candidates[0].content.parts[0].text;
      translationCache.set(malId, translated);
      return translated;
    }
  } catch (err) {
    console.warn('Translation failed:', err);
  }

  return englishText; // Fallback to English
}

/**
 * Show the anime detail modal with full info, trailer, and links.
 */
function showAnimeDetail(anime) {
  const modal = document.getElementById('anime-detail-modal');
  const content = document.getElementById('anime-detail-content');
  if (!modal || !content) return;

  const title = escapeHtml(anime.title);
  const titleJp = anime.title_japanese ? escapeHtml(anime.title_japanese) : '';
  const synopsis = anime.synopsis || '';
  const score = anime.score || 'N/A';
  const episodes = anime.episodes || '?';
  const status = translateStatus(anime.status);
  const imageUrl = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url || '';
  const malUrl = anime.url || '#';
  const animeflvUrl = `https://www4.animeflv.net/browse?q=${encodeURIComponent(anime.title)}`;

  // --- Trailer section ---
  let trailerHtml = '';
  const youtubeId = anime.trailer?.youtube_id;
  const embedUrl = anime.trailer?.embed_url;
  const trailerUrl = anime.trailer?.url;

  if (youtubeId) {
    // Build embed URL: no autoplay, Spanish subtitles preferred
    const safeEmbedUrl = `https://www.youtube.com/embed/${youtubeId}?autoplay=0&hl=es&cc_lang_pref=es&cc_load_policy=1&rel=0`;
    trailerHtml = `
      <div class="detail-trailer">
        <h3>🎬 Trailer</h3>
        <div class="trailer-wrapper">
          <iframe 
            src="${safeEmbedUrl}" 
            title="Trailer de ${title}"
            frameborder="0"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            loading="lazy">
          </iframe>
        </div>
      </div>
    `;
  } else if (embedUrl) {
    // Use Jikan's embed_url but strip autoplay
    const cleanUrl = embedUrl.replace('autoplay=1', 'autoplay=0');
    trailerHtml = `
      <div class="detail-trailer">
        <h3>🎬 Trailer</h3>
        <div class="trailer-wrapper">
          <iframe 
            src="${cleanUrl}" 
            title="Trailer de ${title}"
            frameborder="0"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            loading="lazy">
          </iframe>
        </div>
      </div>
    `;
  } else if (trailerUrl) {
    // No embed possible, show link
    trailerHtml = `
      <div class="detail-trailer">
        <h3>🎬 Trailer</h3>
        <a href="${trailerUrl}" target="_blank" rel="noopener" class="trailer-link">
          ▶️ Ver trailer en YouTube
        </a>
      </div>
    `;
  } else {
    // Search YouTube as fallback
    const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(anime.title + ' trailer español')}`;
    trailerHtml = `
      <div class="detail-trailer">
        <h3>🎬 Trailer</h3>
        <p class="no-trailer">Sin trailer disponible en la base de datos.</p>
        <a href="${ytSearchUrl}" target="_blank" rel="noopener" class="trailer-link">
          🔍 Buscar trailer en YouTube
        </a>
      </div>
    `;
  }

  // --- Synopsis: show loading, then translate ---
  const synopsisId = `synopsis-text-${anime.mal_id}`;
  let synopsisHtml;
  if (!synopsis) {
    synopsisHtml = '<p style="color:#6e7681; font-style:italic;">No hay sinopsis disponible.</p>';
  } else if (translationCache.has(anime.mal_id)) {
    // Already translated
    synopsisHtml = `<p id="${synopsisId}">${escapeHtml(translationCache.get(anime.mal_id))}</p>`;
  } else {
    // Show loading state
    synopsisHtml = `
      <p id="${synopsisId}" class="synopsis-loading">
        <span class="synopsis-shimmer">Traduciendo al español...</span>
      </p>
    `;
  }

  content.innerHTML = `
    <button class="detail-close" id="detail-close-btn" title="Cerrar">✕</button>
    
    <div class="detail-hero">
      <img src="${imageUrl}" alt="${title}" class="detail-image">
      <div class="detail-hero-info">
        <h2 class="detail-title">${title}</h2>
        ${titleJp ? `<p class="detail-title-jp">${titleJp}</p>` : ''}
        <div class="detail-badges">
          <span class="detail-badge score">⭐ ${score}</span>
          <span class="detail-badge episodes">📺 ${episodes} eps</span>
          <span class="detail-badge status">${status}</span>
        </div>
        <div class="detail-genres">
          ${(anime.genres || []).map(g => `<span class="genre-tag">${g.name}</span>`).join('')}
        </div>
      </div>
    </div>

    <div class="detail-synopsis">
      <h3>📖 Sinopsis</h3>
      ${synopsisHtml}
    </div>

    ${trailerHtml}

    <div class="detail-actions">
      <a href="${animeflvUrl}" target="_blank" rel="noopener" class="detail-btn animeflv-btn">
        🎌 Ver en AnimeFLV
      </a>
      <a href="${malUrl}" target="_blank" rel="noopener" class="detail-btn mal-btn">
        📋 Ver en MyAnimeList
      </a>
    </div>
  `;

  // Show modal
  modal.classList.add('visible');

  // Close handlers
  document.getElementById('detail-close-btn')?.addEventListener('click', () => closeAnimeDetail());
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeAnimeDetail();
  });

  // Translate synopsis asynchronously (if not cached and has synopsis)
  if (synopsis && !translationCache.has(anime.mal_id)) {
    translateSynopsis(anime.mal_id, synopsis).then(translated => {
      const el = document.getElementById(synopsisId);
      if (el) {
        el.textContent = translated;
        el.classList.remove('synopsis-loading');
      }
    });
  }
}

function closeAnimeDetail() {
  const modal = document.getElementById('anime-detail-modal');
  if (modal) {
    // Stop any playing trailer
    const iframe = modal.querySelector('iframe');
    if (iframe) iframe.src = '';
    modal.classList.remove('visible');
  }
}

// Close with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAnimeDetail();
});

/**
 * Translate status to Spanish.
 */
function translateStatus(status) {
  const map = {
    'Currently Airing': '🟢 En emisión',
    'Finished Airing': '🔴 Finalizado',
    'Not yet aired': '🟡 Por estrenar',
  };
  return map[status] || status || 'Desconocido';
}

/**
 * Simple HTML escape.
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
