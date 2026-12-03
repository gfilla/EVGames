import { onDrag } from '../core/input.js';
import { celebrate } from '../core/confetti.js';

const FOODS = [
  { emoji: '🍎', name: 'apple', namePlural: 'apples', color: 'red' },
  { emoji: '🍓', name: 'strawberry', namePlural: 'strawberries', color: 'red' },
  { emoji: '🍊', name: 'orange', namePlural: 'oranges', color: 'orange' },
  { emoji: '🍋', name: 'lemon', namePlural: 'lemons', color: 'yellow' },
  { emoji: '🍌', name: 'banana', namePlural: 'bananas', color: 'yellow' },
  { emoji: '🍏', name: 'apple', namePlural: 'green apples', color: 'green' },
  { emoji: '🫐', name: 'blueberry', namePlural: 'blueberries', color: 'blue' },
  { emoji: '🍇', name: 'grapes', namePlural: 'grapes', color: 'purple' },
];
const FOOD_COUNT_ON_STAGE = 7;
const FEED_DISTANCE_PX = 140;
const NEXT_ROUND_DELAY_MS = 1600;

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default {
  id: 'feed-the-monster',
  label: '👹',

  _container: null,
  _api: null,
  _target: null,
  _progress: 0,
  _foodEls: [],
  _offHandlers: [],
  _roundTimer: null,

  start(container, api) {
    this._container = container;
    this._api = api;
    this._foodEls = [];
    this._offHandlers = [];

    container.classList.add('monster-game');
    container.innerHTML = `
      <div class="monster-prompt"></div>
      <div class="monster-char">👹</div>
    `;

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
    this._foodEls = [];
    if (this._container) this._container.innerHTML = '';
    this._container = null;
    this._api = null;
    this._target = null;
  },

  _nextRound() {
    const container = this._container;
    if (!container) return;

    this._foodEls.forEach((el) => el.remove());
    this._foodEls = [];
    this._progress = 0;

    const isCountMode = Math.random() < 0.5;
    const targetFood = pick(FOODS);
    this._target = isCountMode
      ? { type: 'count', food: targetFood, count: 2 + Math.floor(Math.random() * 3) }
      : { type: 'color', color: targetFood.color };

    this._renderPrompt();
    this._speakPrompt();
    this._spawnFood();
  },

  _renderPrompt() {
    const prompt = this._container.querySelector('.monster-prompt');
    if (this._target.type === 'count') {
      const icons = Array.from(
        { length: this._target.count },
        () => `<span class="prompt-icon">${this._target.food.emoji}</span>`,
      ).join('');
      prompt.innerHTML = `<div class="prompt-row">${icons}</div>`;
    } else {
      prompt.innerHTML = `<div class="prompt-swatch" style="background: var(--${this._target.color})"></div>`;
    }
  },

  _speakPrompt() {
    const text =
      this._target.type === 'count'
        ? `Feed him ${this._target.count} ${this._target.food.namePlural}!`
        : `Feed him something ${this._target.color}!`;
    this._api.audio.speak(text);
  },

  _spawnFood() {
    const container = this._container;
    const rect = container.getBoundingClientRect();

    const pool = [];
    if (this._target.type === 'count') {
      for (let i = 0; i < this._target.count; i++) pool.push(this._target.food);
    } else {
      pool.push(FOODS.find((f) => f.color === this._target.color));
    }
    while (pool.length < FOOD_COUNT_ON_STAGE) pool.push(pick(FOODS));
    pool.sort(() => Math.random() - 0.5);

    pool.forEach((food, i) => {
      const x = (rect.width / (pool.length + 1)) * (i + 1);
      const y = rect.height * 0.72 + (Math.random() * 60 - 30);
      this._spawnFoodAt(food, x, y);
    });
  },

  _spawnFoodAt(food, x, y) {
    const el = document.createElement('div');
    el.className = 'monster-food';
    el.textContent = food.emoji;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    this._container.appendChild(el);
    this._foodEls.push(el);

    const off = onDrag(el, {
      onStart: () => el.classList.add('monster-food-dragging'),
      onMove: (e) => {
        const rect = this._container.getBoundingClientRect();
        el.style.left = `${e.clientX - rect.left}px`;
        el.style.top = `${e.clientY - rect.top}px`;
      },
      onEnd: (e) => {
        el.classList.remove('monster-food-dragging');
        this._tryFeed(el, food, e);
      },
    });
    this._offHandlers.push(off);
  },

  _tryFeed(el, food, pointerEvent) {
    const monster = this._container.querySelector('.monster-char');
    const monsterRect = monster.getBoundingClientRect();
    const monsterCenterX = monsterRect.left + monsterRect.width / 2;
    const monsterCenterY = monsterRect.top + monsterRect.height / 2;
    const dist = Math.hypot(pointerEvent.clientX - monsterCenterX, pointerEvent.clientY - monsterCenterY);
    if (dist > FEED_DISTANCE_PX) return;

    el.remove();
    this._foodEls = this._foodEls.filter((f) => f !== el);

    const matches =
      this._target.type === 'count' ? food === this._target.food : food.color === this._target.color;

    monster.classList.remove('monster-chomp');
    void monster.offsetWidth; // restart the animation even if it's already running
    monster.classList.add('monster-chomp');
    this._api.audio.playChomp();

    if (!matches) return;

    if (this._target.type === 'count') {
      this._progress += 1;
      const icons = this._container.querySelectorAll('.prompt-icon');
      icons[this._progress - 1]?.classList.add('prompt-icon-done');
      if (this._progress < this._target.count) return;
    }

    this._api.audio.playBurp();
    celebrate({ emoji: '😋' });
    this._roundTimer = setTimeout(() => this._nextRound(), NEXT_ROUND_DELAY_MS);
  },
};
