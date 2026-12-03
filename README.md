# edugame

Two separate things live in this repo:

- **`/hub`** — "Playtime", a tablet-first, offline-capable PWA game hub (plain HTML/CSS/JS, no build step). This is the active project.
- **`/src`** (repo root) — an earlier React + Phaser + Vite prototype (profile/progress tracking, three mini-games). Kept around, not part of the hub.

## Playtime (`/hub`)

A big-picture-button home screen leading to small, gentle mini-games for a young kid on a tablet. No reading required, no fail states, installable to the home screen, works offline.

### Run it locally

No build step — it's static files.

```bash
cd hub
python3 -m http.server 8000
```

Open `http://localhost:8000` in a browser. (Use a local server, not a `file://` URL — the service worker and manifest both need a real origin to register.)

### Test on the tablet over Wi-Fi

With your computer and the tablet on the same Wi-Fi network:

```bash
cd hub
python3 -m http.server 8000 --bind 0.0.0.0
```

Find your computer's local IP (e.g. `ipconfig getifaddr en0` on a Mac), then visit `http://<that-ip>:8000` in Safari/Chrome on the tablet. Use "Add to Home Screen" to install it.

### Deploy to GitHub Pages

A GitHub Actions workflow (`.github/workflows/deploy.yml`) deploys `/hub` to GitHub Pages automatically on every push to `main` — no build step, it just uploads the folder as-is.

**One-time setup in the GitHub UI** (only needed the first time):

1. Push this repo to GitHub if it isn't already there.
2. On GitHub, go to the repo's **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Push to `main` (or re-run the workflow from the **Actions** tab) — the site will be published at `https://<your-username>.github.io/<repo-name>/`.

Because everything in `/hub` uses relative paths (`./…`), it works correctly at that subpath without any edits.

### Updating the offline cache

Bump the `CACHE_VERSION` constant at the top of `hub/sw.js` whenever you change any file in `/hub` — that's what forces installed/offline devices to pick up the update next time they're online.

## Legacy prototype (repo root)

The original React + Phaser app — run with `npm install && npm run dev`. See its own code under `src/` for the profile/progress system and the three existing mini-games.
