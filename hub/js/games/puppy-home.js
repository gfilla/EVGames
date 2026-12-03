import { onDrag } from '../core/input.js';
import { celebrate } from '../core/confetti.js';

const ARRIVAL_DISTANCE_PX = 90;
const MIN_POINT_SPACING_PX = 10;
const STEP_INTERVAL_MS = 35;
const NEXT_ROUND_DELAY_MS = 1600;

export default {
  id: 'puppy-home',
  label: '🐕',

  _container: null,
  _api: null,
  _housePos: { x: 0, y: 0 },
  _pathPoints: [],
  _offDrag: null,
  _walkTimer: null,
  _trailEl: null,

  start(container, api) {
    this._container = container;
    this._api = api;
    this._pathPoints = [];

    container.classList.add('puppy-game');
    container.innerHTML = `
      <svg class="puppy-trail-svg"><polyline class="puppy-trail-line" points=""/></svg>
      <div class="puppy-house">🏠</div>
      <div class="puppy-char">🐶</div>
    `;
    this._trailEl = container.querySelector('.puppy-trail-line');

    this._placeRound();

    this._offDrag = onDrag(container, {
      onStart: (e) => this._startPath(e),
      onMove: (e) => this._extendPath(e),
      onEnd: () => this._finishPath(),
    });
  },

  stop() {
    if (this._walkTimer) {
      clearInterval(this._walkTimer);
      this._walkTimer = null;
    }
  },

  cleanup() {
    this.stop();
    this._offDrag?.();
    this._offDrag = null;
    if (this._container) this._container.innerHTML = '';
    this._container = null;
    this._api = null;
    this._pathPoints = [];
  },

  _placeRound() {
    const rect = this._container.getBoundingClientRect();
    const puppy = this._container.querySelector('.puppy-char');
    const house = this._container.querySelector('.puppy-house');

    const puppyPos = { x: rect.width * (0.1 + Math.random() * 0.15), y: rect.height * (0.6 + Math.random() * 0.25) };
    this._housePos = { x: rect.width * (0.75 + Math.random() * 0.15), y: rect.height * (0.15 + Math.random() * 0.25) };

    puppy.style.left = `${puppyPos.x}px`;
    puppy.style.top = `${puppyPos.y}px`;
    house.style.left = `${this._housePos.x}px`;
    house.style.top = `${this._housePos.y}px`;
  },

  _startPath(e) {
    if (this._walkTimer) return; // puppy is mid-walk — ignore new drags until it settles
    const rect = this._container.getBoundingClientRect();
    this._pathPoints = [{ x: e.clientX - rect.left, y: e.clientY - rect.top }];
    this._updateTrail();
  },

  _extendPath(e) {
    if (this._pathPoints.length === 0) return;
    const rect = this._container.getBoundingClientRect();
    const point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const last = this._pathPoints[this._pathPoints.length - 1];
    if (Math.hypot(point.x - last.x, point.y - last.y) >= MIN_POINT_SPACING_PX) {
      this._pathPoints.push(point);
      this._updateTrail();
    }
  },

  _updateTrail() {
    this._trailEl.setAttribute('points', this._pathPoints.map((p) => `${p.x},${p.y}`).join(' '));
  },

  _finishPath() {
    if (this._pathPoints.length < 2) {
      this._pathPoints = [];
      return;
    }
    this._walkPuppyAlongPath();
  },

  _walkPuppyAlongPath() {
    const puppy = this._container.querySelector('.puppy-char');
    const points = this._pathPoints;
    let i = 1; // the puppy "hops" to the path's start, then walks the rest

    puppy.style.left = `${points[0].x}px`;
    puppy.style.top = `${points[0].y}px`;

    this._walkTimer = setInterval(() => {
      if (i >= points.length) {
        clearInterval(this._walkTimer);
        this._walkTimer = null;
        this._arrive(points[points.length - 1]);
        return;
      }
      puppy.style.left = `${points[i].x}px`;
      puppy.style.top = `${points[i].y}px`;
      i += 1;
    }, STEP_INTERVAL_MS);
  },

  _arrive(finalPoint) {
    this._pathPoints = [];
    this._updateTrail();

    const dist = Math.hypot(finalPoint.x - this._housePos.x, finalPoint.y - this._housePos.y);
    if (dist <= ARRIVAL_DISTANCE_PX) {
      const puppy = this._container.querySelector('.puppy-char');
      puppy.style.left = `${this._housePos.x}px`;
      puppy.style.top = `${this._housePos.y}px`;
      this._api.audio.playSuccess();
      celebrate({ emoji: '🐶' });
      setTimeout(() => this._placeRound(), NEXT_ROUND_DELAY_MS);
    } else {
      this._api.audio.playTapFeedback();
    }
  },
};
