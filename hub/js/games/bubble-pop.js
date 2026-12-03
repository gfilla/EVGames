import { onTap } from '../core/input.js';
import { celebrate } from '../core/confetti.js';

const BUBBLE_COLORS = ['#FF9ACB', '#74C0FC', '#8CE99A', '#FFD966', '#C084FC', '#FFA36B'];
const SURPRISE_EMOJI = ['🐟', '⭐', '🦋', '🍓'];
const SPAWN_INTERVAL_MS = 850;
const SURPRISE_CHANCE = 0.18;
const CELEBRATE_EVERY_N_POPS = 10;

export default {
  id: 'bubble-pop',
  label: '🫧',

  _container: null,
  _api: null,
  _spawnTimer: null,
  _popCount: 0,
  _roundOver: false,
  _offMiss: null,
  _offPlayAgain: null,

  start(container, api) {
    this._container = container;
    this._api = api;
    this._offMiss = null;
    this._offPlayAgain = null;

    container.classList.add('bubble-pop-game');
    container.innerHTML = `
      <div class="bubble-counter">🫧 <span class="bubble-counter-value">0</span></div>
      <div class="bubble-end-screen hidden">
        <div class="bubble-end-card">
          <p class="bubble-end-message">Good job! Play again?</p>
          <button type="button" class="bubble-end-button" aria-label="Play again">🔄</button>
        </div>
      </div>
    `;

    const playAgainBtn = container.querySelector('.bubble-end-button');
    this._offPlayAgain = onTap(playAgainBtn, () => this._beginRound());

    this._offMiss = onTap(container, (e) => {
      if (this._roundOver) return;
      if (e.target !== container) return; // a bubble already handled its own tap
      this._spawnSparkle(e.clientX, e.clientY);
      api.audio.playTapFeedback();
    });

    this._beginRound();
  },

  stop() {
    if (this._spawnTimer) {
      clearInterval(this._spawnTimer);
      this._spawnTimer = null;
    }
    this._container?.querySelectorAll('.bubble').forEach((b) => {
      b.style.animationPlayState = 'paused';
    });
  },

  cleanup() {
    this.stop();
    this._offMiss?.();
    this._offMiss = null;
    this._offPlayAgain?.();
    this._offPlayAgain = null;
    if (this._container) this._container.innerHTML = '';
    this._container = null;
    this._api = null;
  },

  _beginRound() {
    this.stop();
    this._container.querySelectorAll('.bubble').forEach((b) => b.remove());
    this._container.querySelector('.bubble-end-screen').classList.add('hidden');

    this._popCount = 0;
    this._roundOver = false;
    this._updateCounter();

    this._spawnTimer = setInterval(() => this._spawnBubble(), SPAWN_INTERVAL_MS);
    this._spawnBubble();
  },

  _updateCounter() {
    const el = this._container.querySelector('.bubble-counter-value');
    if (el) el.textContent = String(this._popCount);
  },

  _spawnBubble() {
    const container = this._container;
    if (!container || this._roundOver) return;

    const size = 70 + Math.random() * 60;
    const isSurprise = Math.random() < SURPRISE_CHANCE;
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.style.setProperty('--size', `${size}px`);
    bubble.style.setProperty('--left', `${5 + Math.random() * 85}%`);
    bubble.style.setProperty('--duration', `${6 + Math.random() * 3}s`);
    bubble.style.setProperty('--drift', `${-40 + Math.random() * 80}px`);
    bubble.style.background = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    if (isSurprise) {
      bubble.dataset.surprise = SURPRISE_EMOJI[Math.floor(Math.random() * SURPRISE_EMOJI.length)];
    }

    bubble.addEventListener('animationend', () => this._bubbleEscaped(bubble));
    // Stop the container's own tap listener from also firing for taps that land on a bubble.
    bubble.addEventListener('pointerdown', (e) => e.stopPropagation());
    onTap(bubble, (e) => {
      e.stopPropagation();
      this._popBubble(bubble);
    });

    container.appendChild(bubble);
  },

  _popBubble(bubble) {
    if (bubble.dataset.popped || this._roundOver) return;
    bubble.dataset.popped = 'true';
    const api = this._api;
    const surprise = bubble.dataset.surprise;

    if (surprise) {
      bubble.textContent = surprise;
      bubble.classList.add('bubble-surprise');
      api.audio.playSuccess();
    } else {
      api.audio.playPop();
    }

    bubble.classList.add('bubble-pop-anim');
    setTimeout(() => bubble.remove(), 260);

    this._popCount += 1;
    this._updateCounter();
    if (this._popCount % CELEBRATE_EVERY_N_POPS === 0) {
      celebrate({ emoji: '🎉' });
    }
  },

  /** A bubble that floats all the way up without being popped ends the round. */
  _bubbleEscaped(bubble) {
    bubble.remove();
    if (bubble.dataset.popped || this._roundOver) return;

    this._roundOver = true;
    this.stop();
    this._container.querySelectorAll('.bubble').forEach((b) => b.remove());
    this._api.audio.playSuccess();
    this._container.querySelector('.bubble-end-screen').classList.remove('hidden');
  },

  _spawnSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.className = 'tap-sparkle';
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    sparkle.textContent = '✨';
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 500);
  },
};
