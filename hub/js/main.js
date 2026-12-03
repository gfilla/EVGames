import { unlockAudio, audio } from './core/audio.js';
import { onTap, onLongPress } from './core/input.js';
import { createParentGate } from './core/settings.js';

import bubblePop from './games/bubble-pop.js';
import soundPiano from './games/sound-piano.js';
import feedTheMonster from './games/feed-the-monster.js';
import findHiddenAnimal from './games/find-hidden-animal.js';
import stickerScene from './games/sticker-scene.js';
import buildAFriend from './games/build-a-friend.js';
import coloringBook from './games/coloring-book.js';
import puppyHome from './games/puppy-home.js';
import legacyArcade from './games/legacy-arcade.js';

const GAMES = [
  bubblePop,
  soundPiano,
  feedTheMonster,
  findHiddenAnimal,
  stickerScene,
  buildAFriend,
  coloringBook,
  puppyHome,
  legacyArcade,
];

const api = { audio };

const startScreen = document.getElementById('start-screen');
const homeScreen = document.getElementById('home-screen');
const gameScreen = document.getElementById('game-screen');
const gameGrid = document.getElementById('game-grid');
const gameContainer = document.getElementById('game-container');
const homeBtn = document.getElementById('home-btn');
const resetBtn = document.getElementById('reset-btn');
const startBtn = document.getElementById('start-btn');

const SCREENS = [startScreen, homeScreen, gameScreen];
let activeGame = null;

function showScreen(el) {
  SCREENS.forEach((s) => s.classList.add('hidden'));
  el.classList.remove('hidden');
}

function buildHomeGrid() {
  GAMES.forEach((game) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-tile';
    btn.textContent = game.label;
    btn.setAttribute('aria-label', game.id);
    onTap(btn, () => openGame(game));
    gameGrid.appendChild(btn);
  });
}

function openGame(game) {
  if (activeGame) {
    activeGame.stop();
    activeGame.cleanup();
  }
  gameContainer.innerHTML = '';
  activeGame = game;
  showScreen(gameScreen);
  game.start(gameContainer, api);
}

/** Every game's start() already fully (re)initializes its state, so "reset" is just restarting it fresh. */
function resetGame() {
  if (activeGame) openGame(activeGame);
}

function goHome() {
  if (activeGame) {
    activeGame.stop();
    activeGame.cleanup();
    activeGame = null;
  }
  showScreen(homeScreen);
}

onTap(startBtn, () => {
  unlockAudio();
  showScreen(homeScreen);
});
onTap(homeBtn, goHome);
onTap(resetBtn, resetGame);

buildHomeGrid();

// Hidden parent gate — a 3s long-press in a fixed corner, reachable from any screen.
const parentGate = createParentGate();
document.body.append(parentGate.zone, parentGate.panel);
onLongPress(parentGate.zone, 3000, () => parentGate.open());

// Relative path so this keeps working at https://<user>.github.io/<repo>/.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline support just won't be available this session — the app still works online.
    });
  });
}
