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
  _offMiss: null,

  start(container, api) {
    this._container = container;
    this._api = api;
    this._popCount = 0;

    container.classList.add('bubble-pop-game');

    this._offMiss = onTap(container, (e) => {
      if (e.target !== container) return; // a bubble already handled its own tap
      this._spawnSparkle(e.clientX, e.clientY);
      api.audio.playTapFeedback();
    });

    this._spawnTimer = setInterval(() => this._spawnBubble(), SPAWN_INTERVAL_MS);
    this._spawnBubble();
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
    if (this._container) this._container.innerHTML = '';
    this._container = null;
    this._api = null;
  },

  _spawnBubble() {
    const container = this._container;
    if (!container) return;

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

    bubble.addEventListener('animationend', () => bubble.remove());
    // Stop the container's own tap listener from also firing for taps that land on a bubble.
    bubble.addEventListener('pointerdown', (e) => e.stopPropagation());
    onTap(bubble, (e) => {
      e.stopPropagation();
      this._popBubble(bubble);
    });

    container.appendChild(bubble);
  },

  _popBubble(bubble) {
    if (bubble.dataset.popped) return;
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
    if (this._popCount % CELEBRATE_EVERY_N_POPS === 0) {
      celebrate({ emoji: '🎉' });
    }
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
