/** Animated SVG Fatfouta — chubby orange tabby companion */
export function createFatfouta(container, mood = 'idle') {
  if (!container) return null;

  container.innerHTML = `
    <svg class="fatfouta-svg" viewBox="0 0 200 180" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bodyGrad" cx="40%" cy="35%">
          <stop offset="0%" stop-color="#ffb347"/>
          <stop offset="100%" stop-color="#e8862a"/>
        </radialGradient>
        <filter id="softShadow">
          <feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity="0.25"/>
        </filter>
      </defs>
      <!-- Tail -->
      <g class="fatfouta-tail">
        <path d="M30 120 Q5 90 15 55 Q20 40 35 50" fill="none" stroke="#e8862a" stroke-width="14" stroke-linecap="round"/>
        <path d="M30 120 Q5 90 15 55 Q20 40 35 50" fill="none" stroke="#ffb347" stroke-width="8" stroke-linecap="round"/>
      </g>
      <!-- Body -->
      <ellipse class="fatfouta-body" cx="100" cy="115" rx="62" ry="52" fill="url(#bodyGrad)" filter="url(#softShadow)"/>
      <!-- Belly spot -->
      <ellipse cx="100" cy="125" rx="38" ry="32" fill="#ffd89b" opacity="0.6"/>
      <!-- Stripes -->
      <path d="M70 85 Q100 78 130 85" stroke="#d4741a" stroke-width="4" fill="none" opacity="0.5"/>
      <path d="M65 100 Q100 93 135 100" stroke="#d4741a" stroke-width="3" fill="none" opacity="0.4"/>
      <!-- Head -->
      <circle class="fatfouta-head" cx="100" cy="62" r="38" fill="url(#bodyGrad)" filter="url(#softShadow)"/>
      <!-- Ears -->
      <polygon class="fatfouta-ear left" points="68,35 58,8 82,28" fill="#e8862a"/>
      <polygon class="fatfouta-ear right" points="132,35 142,8 118,28" fill="#e8862a"/>
      <polygon points="70,32 64,14 78,26" fill="#ffb6c1"/>
      <polygon points="130,32 136,14 122,26" fill="#ffb6c1"/>
      <!-- Eyes -->
      <g class="fatfouta-eyes">
        <ellipse class="eye left" cx="84" cy="58" rx="10" ry="11" fill="#fff"/>
        <ellipse class="eye right" cx="116" cy="58" rx="10" ry="11" fill="#fff"/>
        <ellipse class="pupil left" cx="86" cy="59" rx="5" ry="6" fill="#2d1b0e"/>
        <ellipse class="pupil right" cx="118" cy="59" rx="5" ry="6" fill="#2d1b0e"/>
        <ellipse class="shine left" cx="88" cy="56" rx="2" ry="2.5" fill="#fff"/>
        <ellipse class="shine right" cx="120" cy="56" rx="2" ry="2.5" fill="#fff"/>
      </g>
      <!-- Nose & mouth -->
      <polygon points="100,68 96,72 104,72" fill="#ffb6c1"/>
      <path class="fatfouta-mouth" d="M100 72 Q93 78 88 75 M100 72 Q107 78 112 75" stroke="#2d1b0e" stroke-width="2" fill="none" stroke-linecap="round"/>
      <!-- Whiskers -->
      <g class="whiskers" stroke="#2d1b0e" stroke-width="1.5" opacity="0.6">
        <line x1="60" y1="65" x2="30" y2="60"/>
        <line x1="60" y1="70" x2="28" y2="72"/>
        <line x1="60" y1="75" x2="32" y2="82"/>
        <line x1="140" y1="65" x2="170" y2="60"/>
        <line x1="140" y1="70" x2="172" y2="72"/>
        <line x1="140" y1="75" x2="168" y2="82"/>
      </g>
      <!-- Paws -->
      <ellipse class="paw left" cx="68" cy="158" rx="14" ry="10" fill="#ffb347"/>
      <ellipse class="paw right" cx="132" cy="158" rx="14" ry="10" fill="#ffb347"/>
      <!-- Heart (hidden by default) -->
      <g class="fatfouta-heart" opacity="0">
        <path d="M100 30 C100 20 85 15 85 28 C85 15 70 20 70 30 C70 45 100 55 100 55 C100 55 130 45 130 30 C130 20 115 15 115 28 C115 15 100 20 100 30" fill="#e74c3c"/>
      </g>
    </svg>
  `;

  const svg = container.querySelector('.fatfouta-svg');
  setMood(container, mood);
  return svg;
}

export function setMood(container, mood) {
  if (!container) return;
  container.classList.remove('mood-idle', 'mood-happy', 'mood-sad', 'mood-excited', 'mood-sleepy', 'mood-celebrate');
  container.classList.add(`mood-${mood}`);

  const heart = container.querySelector('.fatfouta-heart');
  if (heart) {
    heart.style.opacity = mood === 'celebrate' || mood === 'happy' ? '1' : '0';
  }
}

export function bounceFatfouta(container) {
  if (!container) return;
  container.classList.remove('bounce');
  void container.offsetWidth;
  container.classList.add('bounce');
}

export function walkFatfouta(container, direction = 1) {
  if (!container) return;
  container.style.setProperty('--walk-dir', direction);
  container.classList.add('walking');
}

export function stopWalk(container) {
  container?.classList.remove('walking');
}
