# YouTube Ad Blocker (MV3)

Blocks and skips YouTube ads using Chrome's Declarative Net Request API and DOM cleanup.

## Install
1. Open Chrome: `chrome://extensions`
2. Enable **Developer mode** (top-right).
3. Click **Load unpacked** and select the `yt-ad-blocker` folder.
4. Pin the extension if you like.

## Notes
- This is tuned for YouTube's frequently changing ad patterns. If ads slip through, reload the tab.
- Manifest V3 uses `declarativeNetRequest` (no `webRequestBlocking` needed).
- You can expand `rules.json` with more filters (keep IDs unique).
- Some experiments include skipping by fast-forwarding short pre-rolls and auto-clicking skip buttons.

## Troubleshooting
- If YouTube breaks playback:
  - Disable the extension, reload, then re-enable.
  - Temporarily comment out aggressive rules in `rules.json` (e.g., `googlevideo` entries).
- For performance: keep intervals > 600ms and rely on MutationObserver for SPA updates.