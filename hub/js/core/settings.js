const STORAGE_KEY = 'hub:settings';

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function save(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore (private browsing / storage full) — settings just won't persist
  }
}

const listeners = new Set();

const state = {
  volume: 0.8,
  voicePromptsEnabled: true,
  ...load(),
};

export const settings = {
  get volume() {
    return state.volume;
  },
  get voicePromptsEnabled() {
    return state.voicePromptsEnabled;
  },
  setVolume(value) {
    state.volume = Math.max(0, Math.min(1, value));
    save(state);
    listeners.forEach((fn) => fn(state));
  },
  setVoicePromptsEnabled(value) {
    state.voicePromptsEnabled = Boolean(value);
    save(state);
    listeners.forEach((fn) => fn(state));
  },
  onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

/**
 * Builds the hidden parent-gate overlay: an invisible zone in a screen corner
 * (wire a long-press on `.zone` via core/input.js's onLongPress) that reveals
 * a volume slider + voice toggle when `.open()` is called.
 */
export function createParentGate() {
  const zone = document.createElement('div');
  zone.className = 'parent-gate-zone';
  zone.setAttribute('aria-hidden', 'true');

  const panel = document.createElement('div');
  panel.className = 'parent-gate-panel hidden';
  panel.innerHTML = `
    <div class="parent-gate-card">
      <h2>Grown-up Settings</h2>
      <label class="parent-gate-row">
        Sound volume
        <input type="range" min="0" max="1" step="0.05" class="volume-slider" />
      </label>
      <label class="parent-gate-row">
        Voice prompts
        <input type="checkbox" class="voice-toggle" />
      </label>
      <button type="button" class="parent-gate-close">Close</button>
    </div>
  `;

  const volumeSlider = panel.querySelector('.volume-slider');
  const voiceToggle = panel.querySelector('.voice-toggle');
  const closeBtn = panel.querySelector('.parent-gate-close');

  volumeSlider.addEventListener('input', () => {
    settings.setVolume(Number(volumeSlider.value));
  });
  voiceToggle.addEventListener('change', () => {
    settings.setVoicePromptsEnabled(voiceToggle.checked);
  });
  closeBtn.addEventListener('click', () => {
    panel.classList.add('hidden');
  });

  function open() {
    volumeSlider.value = String(settings.volume);
    voiceToggle.checked = settings.voicePromptsEnabled;
    panel.classList.remove('hidden');
  }

  return { zone, panel, open };
}
