# Naruto Shippuden Canon / Filler Detector

A lightweight Chromium browser extension (Brave, Chrome, Edge) that displays a color-coded badge on Netflix indicating whether the current **Naruto Shippuden** episode (1–500) is **Canon**, **Filler**, or **Mixed / Novel**.

## Features

- **Real-time Episode Detection:** Reads the episode number directly from Netflix's player overlay—works regardless of whether your Netflix interface is in English or Spanish.
- **Auto-Hiding Overlay:** Appears in the top-right corner when player controls are visible and fades out automatically during fullscreen playback.
- **Remote Episode Database:** Fetches `episodes.json` directly from GitHub and caches it in `localStorage`, allowing episode classifications to be updated without reinstalling the extension.

## How It Works

1. **DOM Inspection (`content.js`):** Polls `[data-uia="video-title"]` every `300ms` on `/watch` routes, strips diacritics (`Shippūden` → `shippuden`), and extracts the continuous episode number (`1`–`500`).
2. **Visibility Tracking:** Checks computed styles and bounding boxes so the badge stays synchronized with Netflix's auto-hiding HUD and renders inside `document.fullscreenElement` when in fullscreen mode.
3. **Remote Lookup (`episodes.json`):** Maps the episode number against verified ranges based on [Anime Filler List](https://www.animefillerlist.com/shows/naruto-shippuden):
   - 🟢 **Canon** (`#2ecc71`)
   - 🔴 **Filler** (`#e74c3c`)
   - 🟠 **Mixed / Novel** (`#f39c12`)

## Installation (Brave / Chrome)

1. Download this repository by clicking **Code → Download ZIP** and extract it to a permanent folder on your computer.
2. Open your browser and navigate to `brave://extensions/` (or `chrome://extensions/`).
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
5. Open any *Naruto Shippuden* episode on Netflix and move your mouse over the video to see the badge.

## Repository Structure

```text
├── manifest.json   # Extension configuration (Manifest V3)
├── content.js      # Netflix DOM reader and badge controller
├── styles.css      # Floating badge styling
├── episodes.json   # Episode classification ranges (1–500)
└── icon.png        # Extension toolbar icon
```

## Customization

To use your own episode ranges, fork this repository, edit `episodes.json`, and update `GITHUB_DATA_URL` on line 1 of `content.js` to point to your raw GitHub file URL.