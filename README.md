# Footbore - Football Content Blocker

A Chrome extension that automatically detects and replaces football/soccer content with interesting stories from Hacker News. Perfect for those who prefer technology news over sports!

## Features

- 🚫 **Smart Detection**: Identifies football/soccer content using comprehensive keyword matching
- 📰 **HN Integration**: Replaces sports content with top stories from Hacker News
- 🎯 **Targeted Replacement**: Works on articles, headlines, images, and links
- 📊 **Statistics Tracking**: Monitor how much football content has been blocked
- 🔄 **Dynamic Updates**: Automatically handles dynamically loaded content
- 🎨 **Clean UI**: Seamless replacement with styled HN story cards
- 🌓 **Dark Mode Support**: Adapts to your system theme preferences

## Installation

### Method 1: Load as Unpacked Extension (Development)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked"
4. Select the `footbore` directory containing this extension
5. The extension icon should appear in your toolbar

### Method 2: Generate Icons First

Before loading the extension, you need to generate the icon files:

1. Open `generate_icons.html` in Chrome
2. Click each "Download" button to save the icons:
   - `icon16.png`
   - `icon48.png`
   - `icon128.png`
3. Save these files in the extension root directory
4. Follow Method 1 to load the extension

## Usage

### Basic Operation

Once installed, Footbore works automatically:
- Visit any website with football/soccer content
- The extension will detect and replace the content with HN stories
- Replaced content is marked with an orange border and "HN" badge

### Popup Controls

Click the extension icon to access:
- **Toggle Switch**: Enable/disable the extension
- **Statistics**: View replacement count and last activity
- **Refresh Stories**: Get fresh stories from Hacker News
- **Reset Stats**: Clear the statistics counter

## How It Works

### Detection Keywords

The extension detects content containing:
- General terms: football, soccer, futbol, etc.
- Leagues: Premier League, Champions League, La Liga, etc.
- Clubs: Manchester United, Real Madrid, Barcelona, etc.
- Players: Messi, Ronaldo, Haaland, Mbappe, etc.
- Football-specific terms: goalkeeper, penalty, offside, etc.

### Replacement Process

1. Content script scans the page for football-related content
2. Detected elements are replaced with HN story cards
3. Each replacement shows:
   - Story title (linked to original URL)
   - Points and comment count
   - Author information
   - Link to HN discussion

### Data Sources

- **Hacker News API**: Official Firebase API for top stories
- **Caching**: Stories are cached for 30 minutes to reduce API calls
- **Background Updates**: Automatic refresh every 30 minutes

## Privacy

Footbore respects your privacy:
- No user data is collected or transmitted
- All processing happens locally in your browser
- Only connects to Hacker News public API
- No analytics or tracking

## Customization

### Adjusting Detection Sensitivity

Edit `content.js` to modify the `footballKeywords` array:
- Add more keywords for stricter detection
- Remove keywords to reduce false positives
- Add sport-specific terms for your region

### Styling Changes

Modify `styles.css` to customize:
- Replacement card appearance
- Color scheme (default: HN orange)
- Animation effects
- Mobile responsive breakpoints

## Troubleshooting

### Extension Not Working

1. Check if the extension is enabled (toggle in popup)
2. Refresh the page after installation
3. Verify the site isn't blocking content scripts

### No Replacements Happening

1. Check if the page contains detectable football content
2. Open popup to verify HN stories are loaded
3. Click "Refresh Stories" to fetch new content

### Icons Not Showing

1. Generate icons using `generate_icons.html`
2. Ensure PNG files are in the root directory
3. Reload the extension in Chrome

## Development

### File Structure

```
footbore/
├── manifest.json        # Extension configuration
├── background.js        # Service worker for HN API
├── content.js          # Content detection and replacement
├── popup.html          # Extension popup interface
├── popup.js            # Popup functionality
├── styles.css          # Replacement styling
├── generate_icons.html # Icon generator utility
└── README.md           # This file
```

### Testing

1. Load the extension in developer mode
2. Visit sports news sites (ESPN, BBC Sport, etc.)
3. Verify content is detected and replaced
4. Check popup statistics update correctly

### Contributing

Feel free to improve Footbore by:
- Adding more detection keywords
- Improving replacement algorithms
- Adding alternative news sources
- Enhancing the UI/UX

## License

MIT License - Feel free to modify and distribute

## Disclaimer

This extension is intended for personal use to filter unwanted content. It modifies webpage content locally in your browser. Always respect website terms of service.

---

**Footbore** - Because sometimes you just want to read about technology, not touchdowns! ⚽→💻