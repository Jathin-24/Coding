// Full-resolution screenshot via desktopCapturer (main process).
// First call triggers the macOS Screen-Recording permission prompt for the app.
const { desktopCapturer, screen } = require('electron');

async function captureScreenshot() {
  const primary = screen.getPrimaryDisplay();
  const { width, height } = primary.size;
  const scale = primary.scaleFactor || 1;
  const sources = await desktopCapturer.getSources({
    types: ['screen'],
    thumbnailSize: { width: Math.floor(width * scale), height: Math.floor(height * scale) }
  });
  if (!sources.length) return null;

  // Prefer the primary display source.
  // On macOS display_id is reliable; on Windows it can be empty or "0", so we
  // also match by name (Windows labels screens "Screen 1", "Screen 2", etc.)
  // and fall back to the first source if nothing matches.
  const primaryId = String(primary.id);
  const src = sources.find((s) => String(s.display_id) === primaryId)
    || sources.find((s) => s.name && s.name.includes('Screen 1') && sources.length > 1)
    || sources[0];

  const img = src.thumbnail;
  if (!img || img.isEmpty()) return null;
  return img.toDataURL(); // data:image/png;base64,...
}

module.exports = { captureScreenshot };
