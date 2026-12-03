/**
 * Wraps the original React + Phaser prototype (profile/progress tracking,
 * Letter & Sound Match, Count the Sparkles, Rainbow Road Runner) in an
 * iframe so it can live on the same launcher as everything else without a
 * rewrite. Its own code is untouched — this just points at a one-time build
 * of it committed under hub/legacy/.
 *
 * Note: unlike the other games, this one isn't precached by sw.js (its
 * built asset filenames are content-hashed and change on every rebuild), so
 * it needs a network connection the first time it's opened in a session.
 */
export default {
  id: 'legacy-arcade',
  label: '🦄',

  _container: null,
  _iframe: null,

  start(container) {
    this._container = container;
    container.classList.add('legacy-game');

    this._iframe = document.createElement('iframe');
    this._iframe.className = 'legacy-iframe';
    this._iframe.src = './legacy/index.html';
    this._iframe.setAttribute('title', 'Letter & number games');
    container.appendChild(this._iframe);
  },

  stop() {},

  cleanup() {
    this._iframe?.remove();
    this._iframe = null;
    this._container = null;
  },
};
