import { onTap, onDrag } from '../core/input.js';

const STICKERS = ['🐶', '🐱', '🦁', '🐸', '🌳', '🌲', '⭐', '🌸', '🦋'];

export default {
  id: 'sticker-scene',
  label: '🎨',

  _container: null,
  _api: null,
  _offHandlers: [],

  start(container, api) {
    this._container = container;
    this._api = api;
    this._offHandlers = [];

    container.classList.add('sticker-scene-game');
    container.innerHTML = `
      <div class="sticker-canvas"></div>
      <div class="sticker-tray"></div>
    `;

    const tray = container.querySelector('.sticker-tray');
    STICKERS.forEach((emoji, seed) => {
      const trayItem = document.createElement('div');
      trayItem.className = 'sticker-tray-item';
      trayItem.textContent = emoji;
      tray.appendChild(trayItem);

      let dragGhost = null;

      const off = onDrag(trayItem, {
        onStart: (e) => {
          dragGhost = document.createElement('div');
          dragGhost.className = 'sticker-placed sticker-dragging';
          dragGhost.textContent = emoji;
          dragGhost.style.left = `${e.clientX}px`;
          dragGhost.style.top = `${e.clientY}px`;
          this._container.appendChild(dragGhost);
        },
        onMove: (e) => {
          if (!dragGhost) return;
          dragGhost.style.left = `${e.clientX}px`;
          dragGhost.style.top = `${e.clientY}px`;
        },
        onEnd: (e) => {
          if (!dragGhost) return;
          const trayRect = tray.getBoundingClientRect();
          const droppedOnTray = e.clientY >= trayRect.top;
          if (droppedOnTray) {
            dragGhost.remove();
          } else {
            dragGhost.classList.remove('sticker-dragging');
            this._wireSticker(dragGhost, emoji, seed);
            this._playSticker(dragGhost, emoji, seed);
          }
          dragGhost = null;
        },
      });
      this._offHandlers.push(off);
    });
  },

  stop() {},

  cleanup() {
    this._offHandlers.forEach((off) => off());
    this._offHandlers = [];
    if (this._container) this._container.innerHTML = '';
    this._container = null;
    this._api = null;
  },

  _wireSticker(el, emoji, seed) {
    const off = onTap(el, () => this._playSticker(el, emoji, seed));
    this._offHandlers.push(off);
  },

  _playSticker(el, emoji, seed) {
    el.classList.remove('sticker-dance');
    void el.offsetWidth;
    el.classList.add('sticker-dance');
    if (emoji === '⭐' || emoji === '🌸') {
      this._api.audio.playNote(440 + seed * 40);
    } else {
      this._api.audio.playAnimalSound(seed);
    }
  },
};
