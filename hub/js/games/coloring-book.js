import { onTap } from '../core/input.js';

const COLORS = [
  { var: '--red', hex: '#FF6B81' },
  { var: '--orange', hex: '#FFA36B' },
  { var: '--yellow', hex: '#FFD966' },
  { var: '--green', hex: '#8CE99A' },
  { var: '--blue', hex: '#74C0FC' },
  { var: '--purple', hex: '#C084FC' },
];
const SPARKLE_EMOJI = ['✨', '⭐', '💫'];
const SPARKLE_MIN_SPACING_PX = 18;

const PICTURES = [
  {
    icon: '☀️',
    svg: `<svg viewBox="0 0 300 220">
      <rect x="0" y="170" width="300" height="50" class="fill-region" data-region="ground" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <circle cx="220" cy="60" r="45" class="fill-region" data-region="sun" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <ellipse cx="90" cy="80" rx="55" ry="30" class="fill-region" data-region="cloud" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
    </svg>`,
  },
  {
    icon: '🌸',
    svg: `<svg viewBox="0 0 300 300">
      <rect x="140" y="170" width="20" height="100" class="fill-region" data-region="stem" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <ellipse cx="110" cy="230" rx="30" ry="15" class="fill-region" data-region="leaf" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <ellipse cx="150" cy="100" rx="35" ry="55" class="fill-region" data-region="petal1" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <ellipse cx="150" cy="100" rx="35" ry="55" transform="rotate(90 150 100)" class="fill-region" data-region="petal2" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <ellipse cx="150" cy="100" rx="35" ry="55" transform="rotate(45 150 100)" class="fill-region" data-region="petal3" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <ellipse cx="150" cy="100" rx="35" ry="55" transform="rotate(135 150 100)" class="fill-region" data-region="petal4" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <circle cx="150" cy="100" r="25" class="fill-region" data-region="center" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
    </svg>`,
  },
  {
    icon: '🐟',
    svg: `<svg viewBox="0 0 300 200">
      <path d="M 230 100 L 290 60 L 290 140 Z" class="fill-region" data-region="tail" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <ellipse cx="140" cy="100" rx="100" ry="60" class="fill-region" data-region="body" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <circle cx="90" cy="85" r="8" fill="#4A3B5C"/>
    </svg>`,
  },
  {
    icon: '🏠',
    svg: `<svg viewBox="0 0 300 260">
      <path d="M 150 40 L 260 120 L 40 120 Z" class="fill-region" data-region="roof" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <rect x="60" y="120" width="180" height="110" class="fill-region" data-region="wall" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <rect x="130" y="170" width="40" height="60" class="fill-region" data-region="door" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
      <rect x="80" y="145" width="35" height="35" class="fill-region" data-region="window" fill="#ffffff" stroke="#4A3B5C" stroke-width="4"/>
    </svg>`,
  },
];

export default {
  id: 'coloring-book',
  label: '🖍️',

  _container: null,
  _api: null,
  _selectedColor: COLORS[0].hex,
  _brushMode: false,
  _offHandlers: [],
  _offDrag: null,
  _lastSparkleAt: null,

  start(container, api) {
    this._container = container;
    this._api = api;
    this._offHandlers = [];
    this._selectedColor = COLORS[0].hex;
    this._brushMode = false;

    container.classList.add('coloring-book-game');
    container.innerHTML = `
      <div class="coloring-picture-picker"></div>
      <div class="coloring-canvas"></div>
      <div class="coloring-palette"></div>
    `;

    this._buildPicturePicker();
    this._buildPalette();
    this._loadPicture(0);

    // Deliberately not using core/input.js's onDrag here: it calls
    // setPointerCapture on whatever it's attached to, which would hijack
    // pointerup away from the fill-region taps nested inside this canvas.
    // A plain "is the pointer currently down" flag avoids that entirely.
    const canvas = container.querySelector('.coloring-canvas');
    let brushPointerDown = false;
    const onPointerDown = () => {
      brushPointerDown = true;
    };
    const onPointerUp = () => {
      brushPointerDown = false;
    };
    const onPointerMove = (e) => {
      if (brushPointerDown && this._brushMode) this._spawnSparkle(e.clientX, e.clientY);
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointermove', onPointerMove);
    this._offDrag = () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMove);
    };
  },

  stop() {},

  cleanup() {
    this._offHandlers.forEach((off) => off());
    this._offHandlers = [];
    this._offDrag?.();
    this._offDrag = null;
    if (this._container) this._container.innerHTML = '';
    this._container = null;
    this._api = null;
  },

  _buildPicturePicker() {
    const row = this._container.querySelector('.coloring-picture-picker');
    PICTURES.forEach((pic, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-btn';
      btn.textContent = pic.icon;
      row.appendChild(btn);
      const off = onTap(btn, () => this._loadPicture(index));
      this._offHandlers.push(off);
    });
  },

  _buildPalette() {
    const row = this._container.querySelector('.coloring-palette');
    COLORS.forEach(({ hex }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-btn palette-swatch';
      btn.style.background = hex;
      row.appendChild(btn);
      const off = onTap(btn, () => {
        this._selectedColor = hex;
        this._brushMode = false;
        this._highlightSelection(row, btn);
      });
      this._offHandlers.push(off);
    });

    const brushBtn = document.createElement('button');
    brushBtn.type = 'button';
    brushBtn.className = 'palette-btn rainbow-brush-btn';
    brushBtn.textContent = '🌈';
    row.appendChild(brushBtn);
    const off = onTap(brushBtn, () => {
      this._brushMode = true;
      this._highlightSelection(row, brushBtn);
    });
    this._offHandlers.push(off);

    this._highlightSelection(row, row.firstElementChild);
  },

  _highlightSelection(row, selectedBtn) {
    row.querySelectorAll('.palette-btn').forEach((b) => b.classList.remove('palette-btn-selected'));
    selectedBtn.classList.add('palette-btn-selected');
  },

  _loadPicture(index) {
    const canvas = this._container.querySelector('.coloring-canvas');
    canvas.innerHTML = PICTURES[index].svg;

    canvas.querySelectorAll('.fill-region').forEach((region) => {
      const off = onTap(region, () => {
        if (this._brushMode) {
          const rect = region.getBoundingClientRect();
          this._spawnSparkle(rect.left + rect.width / 2, rect.top + rect.height / 2);
          return;
        }
        region.setAttribute('fill', this._selectedColor);
        this._api.audio.playTapFeedback();
      });
      this._offHandlers.push(off);
    });
  },

  _spawnSparkle(x, y) {
    if (this._lastSparkleAt) {
      const dist = Math.hypot(x - this._lastSparkleAt.x, y - this._lastSparkleAt.y);
      if (dist < SPARKLE_MIN_SPACING_PX) return;
    }
    this._lastSparkleAt = { x, y };

    const sparkle = document.createElement('div');
    sparkle.className = 'brush-sparkle';
    sparkle.textContent = SPARKLE_EMOJI[Math.floor(Math.random() * SPARKLE_EMOJI.length)];
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    sparkle.style.color = COLORS[Math.floor(Math.random() * COLORS.length)].hex;
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 700);
  },
};
