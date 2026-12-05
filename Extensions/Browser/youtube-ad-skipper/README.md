# YouTube Ad Skipper & Tracker

A Chrome extension that automatically skips YouTube ads and stores their links for later viewing.

## Features

- ✅ **Automatic Ad Skipping**: Instantly skips all YouTube ads
- 📊 **Ad Tracking**: Stores links and information about skipped ads
- 📋 **View History**: See all ads you've skipped in a clean interface
- 💾 **Export Data**: Export your ad history as JSON
- 🗑️ **Manage Ads**: Delete individual ads or clear all history

## Installation

1. **Download the Extension Files**
   - Save all the files in a folder named `youtube-ad-skipper`

2. **Create Extension Icons** (Optional but recommended)
   - Create three PNG icons: 16x16, 48x48, and 128x128 pixels
   - Name them `icon16.png`, `icon48.png`, and `icon128.png`
   - Place them in the extension folder
   - Or use placeholder images for now

3. **Load the Extension in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `youtube-ad-skipper` folder
   - The extension should now appear in your extensions list

## Usage

1. **Automatic Operation**
   - Visit YouTube
   - The extension automatically runs in the background
   - Ads will be skipped automatically

2. **View Tracked Ads**
   - Click the extension icon in your Chrome toolbar
   - See a list of all skipped ads with:
     - Ad number and timestamp
     - Advertiser URL (when available)
     - Ad title/description

3. **Manage Your Data**
   - **Clear All**: Remove all tracked ads
   - **Export**: Download ad history as JSON file
   - **Delete Individual**: Click the trash icon on any ad

## How It Works

The extension uses several techniques to skip ads:

1. **Detection**: Monitors YouTube for ad indicators
2. **Skip Button**: Clicks the skip button when available
3. **Fast Forward**: Accelerates through non-skippable ads
4. **Tracking**: Captures advertiser links and information before skipping

## Files Structure

```
youtube-ad-skipper/
├── manifest.json       # Extension configuration
├── content.js          # Main ad-skipping logic
├── popup.html          # Extension popup interface
├── popup.js            # Popup functionality
├── styles.css          # Popup styling
├── icon16.png          # 16x16 icon (create this)
├── icon48.png          # 48x48 icon (create this)
├── icon128.png         # 128x128 icon (create this)
└── README.md           # This file
```

## Privacy

- All data is stored locally in your browser
- No data is sent to external servers
- You control your data with clear and export functions

## Notes

- The extension only works on YouTube.com
- Some ads may not have trackable links
- Stores up to 100 most recent ads
- Works with both skippable and non-skippable ads

## Troubleshooting

**Extension not working?**
- Make sure it's enabled in `chrome://extensions/`
- Refresh the YouTube page
- Check browser console for errors

**Ads not being tracked?**
- Some ads don't have accessible URLs
- The extension will still skip them

**Icons showing as placeholder?**
- Create icon images or use any PNG files temporarily
- Icons are optional for functionality

## Legal Disclaimer

This extension is for educational purposes. Use responsibly and in accordance with YouTube's Terms of Service.