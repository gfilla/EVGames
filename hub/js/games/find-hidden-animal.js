import { onTap } from '../core/input.js';
import { celebrate } from '../core/confetti.js';

const SPOTS = ['🌳', '🌳', '☁️', '☁️', '🚪', '🪣'];
const ANIMALS = ['🐰', '🐱', '🐶', '🦊', '🐻', '🐼'];
const SPOT_COUNT = 6;
const NEXT_ROUND_DELAY_MS = 1800;

export default {
  id: 'find-hidden-animal',
  label: '🌳',

  _container: null,
  _api: null,
  _correctIndex: -1,
  _found: false,
  _offHandlers: [],
  _roundTimer: null,

  start(container, api) {
    this._container = container;
    this._api = api;
    this._offHandlers = [];

    container.classList.add('hidden-animal-game');
    container.innerHTML = `<div class="hidden-animal-grid"></div>`;

    this._api.audio.speak('Find the hidden animal!');
    this._nextRound();
  },

  stop() {
    if (this._roundTimer) {
      clearTimeout(this._roundTimer);
      this._roundTimer = null;
    }
  },

  cleanup() {
    this.stop();
    this._offHandlers.forEach((off) => off());
    this._offHandlers = [];
    if (this._container) this._container.innerHTML = '';
    this._container = null;
    this._api = null;
  },

  _nextRound() {
    const grid = this._container?.querySelector('.hidden-animal-grid');
    if (!grid) return;

    this._found = false;
    this._correctIndex = Math.floor(Math.random() * SPOT_COUNT);
    const animal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];

    this._offHandlers.forEach((off) => off());
    this._offHandlers = [];
    grid.innerHTML = '';

    const shuffledSpots = [...SPOTS].sort(() => Math.random() - 0.5);
    for (let i = 0; i < SPOT_COUNT; i++) {
      const spot = document.createElement('button');
      spot.type = 'button';
      spot.className = 'hidden-spot';
      spot.textContent = shuffledSpots[i];
      grid.appendChild(spot);

      const off = onTap(spot, () => this._tapSpot(spot, i, animal));
      this._offHandlers.push(off);
    }
  },

  _tapSpot(spot, index, animal) {
    if (this._found) return;

    if (index === this._correctIndex) {
      this._found = true;
      spot.textContent = animal;
      spot.classList.add('hidden-spot-found');
      this._api.audio.playSuccess();
      celebrate({ emoji: animal });
      this._roundTimer = setTimeout(() => this._nextRound(), NEXT_ROUND_DELAY_MS);
    } else {
      spot.classList.remove('hidden-spot-wiggle');
      void spot.offsetWidth;
      spot.classList.add('hidden-spot-wiggle');
      this._api.audio.playTapFeedback();
    }
  },
};
