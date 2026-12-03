import { onTap } from '../core/input.js';

const HEADS = ['😀', '😺', '🐻', '🐼', '🧑', '👧'];
const HATS = ['🚫', '🎩', '👑', '🧢', '🎓', '⛑️'];
const OUTFITS = [
  { id: 'shirt', label: '👕' },
  { id: 'dress', label: '👗' },
  { id: 'sweater', label: '🧥' },
];
const COLORS = ['--red', '--orange', '--yellow', '--green', '--blue', '--purple', '--pink'];
const FLASH_DURATION_MS = 700;

export default {
  id: 'build-a-friend',
  label: '🧑‍🎨',

  _container: null,
  _api: null,
  _state: { head: HEADS[0], hat: HATS[0], outfit: OUTFITS[0].id, color: COLORS[0] },
  _offHandlers: [],

  start(container, api) {
    this._container = container;
    this._api = api;
    this._offHandlers = [];
    this._state = { head: HEADS[0], hat: HATS[0], outfit: OUTFITS[0].id, color: COLORS[0] };

    container.classList.add('friend-game');
    container.innerHTML = `
      <div class="friend-stage">
        <div class="friend-hat"></div>
        <div class="friend-outfit"></div>
        <div class="friend-head"></div>
      </div>
      <div class="friend-sidebar">
        <div class="palette-row" data-category="head"></div>
        <div class="palette-row" data-category="hat"></div>
        <div class="palette-row" data-category="outfit"></div>
        <div class="palette-row" data-category="color"></div>
      </div>
      <button type="button" class="friend-camera-btn" aria-label="Take a picture">📸</button>
    `;

    this._buildPalette('head', HEADS, (v) => (this._state.head = v));
    this._buildPalette('hat', HATS, (v) => (this._state.hat = v));
    this._buildPalette(
      'outfit',
      OUTFITS.map((o) => o.label),
      (_label, index) => (this._state.outfit = OUTFITS[index].id),
    );
    this._buildColorPalette();

    const cameraBtn = container.querySelector('.friend-camera-btn');
    this._offHandlers.push(onTap(cameraBtn, () => this._takePicture()));

    this._render();
  },

  stop() {},

  cleanup() {
    this._offHandlers.forEach((off) => off());
    this._offHandlers = [];
    if (this._container) this._container.innerHTML = '';
    this._container = null;
    this._api = null;
  },

  _buildPalette(category, options, onPick) {
    const row = this._container.querySelector(`.palette-row[data-category="${category}"]`);
    options.forEach((opt, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-btn';
      btn.textContent = opt;
      row.appendChild(btn);
      const off = onTap(btn, () => {
        onPick(opt, index);
        this._api.audio.playTapFeedback();
        this._render();
      });
      this._offHandlers.push(off);
    });
  },

  _buildColorPalette() {
    const row = this._container.querySelector('.palette-row[data-category="color"]');
    COLORS.forEach((colorVar) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-btn palette-swatch';
      btn.style.background = `var(${colorVar})`;
      row.appendChild(btn);
      const off = onTap(btn, () => {
        this._state.color = colorVar;
        this._api.audio.playTapFeedback();
        this._render();
      });
      this._offHandlers.push(off);
    });
  },

  _render() {
    const container = this._container;
    const hatEl = container.querySelector('.friend-hat');
    const outfitEl = container.querySelector('.friend-outfit');
    const headEl = container.querySelector('.friend-head');

    hatEl.textContent = this._state.hat === '🚫' ? '' : this._state.hat;
    headEl.textContent = this._state.head;
    outfitEl.className = `friend-outfit friend-outfit-${this._state.outfit}`;
    outfitEl.style.background = `var(${this._state.color})`;
  },

  _takePicture() {
    this._api.audio.playCameraClick();

    const flash = document.createElement('div');
    flash.className = 'friend-flash';
    this._container.appendChild(flash);
    setTimeout(() => flash.remove(), FLASH_DURATION_MS);

    const stage = this._container.querySelector('.friend-stage');
    const rect = stage.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
      const sparkle = document.createElement('div');
      sparkle.className = 'tap-sparkle';
      sparkle.textContent = '✨';
      sparkle.style.left = `${rect.left + rect.width / 2 + (Math.random() * 200 - 100)}px`;
      sparkle.style.top = `${rect.top + rect.height / 2 + (Math.random() * 200 - 100)}px`;
      document.body.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 500);
    }
  },
};
