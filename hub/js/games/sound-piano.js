import { onTap } from '../core/input.js';

const NOTE_FREQUENCIES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88];
const KEY_COLORS = ['#FF6B81', '#FFA36B', '#FFD966', '#8CE99A', '#74C0FC', '#C084FC', '#FF9ACB'];
const ANIMAL_EMOJI = ['🐶', '🐱', '🐮', '🐷', '🦆', '🐸', '🐔'];
const MAX_RECORDED_TAPS = 32;
const RECORDING_RESET_GAP_MS = 4000;

export default {
  id: 'sound-piano',
  label: '🎹',

  _container: null,
  _api: null,
  _mode: 'notes', // 'notes' | 'animals'
  _taps: [],
  _lastTapAt: 0,
  _playbackTimers: [],
  _keyEls: [],
  _offHandlers: [],

  start(container, api) {
    this._container = container;
    this._api = api;
    this._mode = 'notes';
    this._taps = [];
    this._lastTapAt = 0;
    this._playbackTimers = [];
    this._keyEls = [];
    this._offHandlers = [];

    container.classList.add('sound-piano-game');
    container.innerHTML = `
      <div class="piano-toolbar">
        <button type="button" class="piano-mode-toggle" aria-label="Switch sounds"></button>
        <button type="button" class="piano-playback" aria-label="Play it back">▶️</button>
      </div>
      <div class="piano-keys"></div>
    `;

    const keysRow = container.querySelector('.piano-keys');
    NOTE_FREQUENCIES.forEach((freq, i) => {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'piano-key';
      key.style.background = KEY_COLORS[i];
      keysRow.appendChild(key);
      this._keyEls.push(key);

      const off = onTap(key, () => this._playKey(i, freq));
      this._offHandlers.push(off);
    });

    const modeToggle = container.querySelector('.piano-mode-toggle');
    const offToggle = onTap(modeToggle, () => this._toggleMode());
    this._offHandlers.push(offToggle);

    const playbackBtn = container.querySelector('.piano-playback');
    const offPlayback = onTap(playbackBtn, () => this._playBack());
    this._offHandlers.push(offPlayback);

    this._renderMode();
  },

  stop() {
    this._playbackTimers.forEach((t) => clearTimeout(t));
    this._playbackTimers = [];
  },

  cleanup() {
    this.stop();
    this._offHandlers.forEach((off) => off());
    this._offHandlers = [];
    this._keyEls = [];
    if (this._container) this._container.innerHTML = '';
    this._container = null;
    this._api = null;
  },

  _toggleMode() {
    this._mode = this._mode === 'notes' ? 'animals' : 'notes';
    this._renderMode();
  },

  _renderMode() {
    const modeToggle = this._container?.querySelector('.piano-mode-toggle');
    if (modeToggle) modeToggle.textContent = this._mode === 'notes' ? '🎵' : '🐾';

    this._keyEls.forEach((key, i) => {
      key.textContent = this._mode === 'animals' ? ANIMAL_EMOJI[i] : '';
    });
  },

  _playKey(index, freq) {
    const key = this._keyEls[index];
    key?.classList.add('piano-key-active');
    setTimeout(() => key?.classList.remove('piano-key-active'), 180);

    const mode = this._mode;
    const sound = () => {
      if (mode === 'animals') this._api.audio.playAnimalSound(index);
      else this._api.audio.playNote(freq);
    };
    sound();
    this._recordTap(index, sound);
  },

  _recordTap(index, sound) {
    const now = performance.now();
    if (now - this._lastTapAt > RECORDING_RESET_GAP_MS) {
      this._taps = [];
    }
    this._lastTapAt = now;
    this._taps.push({ atMs: now, index, sound });
    if (this._taps.length > MAX_RECORDED_TAPS) this._taps.shift();
  },

  _playBack() {
    this.stop(); // cancel any playback already in progress
    if (this._taps.length === 0) return;

    const firstAt = this._taps[0].atMs;
    this._taps.forEach(({ atMs, index, sound }) => {
      const delay = atMs - firstAt;
      const timer = setTimeout(() => {
        sound();
        const key = this._keyEls[index];
        key?.classList.add('piano-key-active');
        setTimeout(() => key?.classList.remove('piano-key-active'), 180);
      }, delay);
      this._playbackTimers.push(timer);
    });
  },
};
