# Smart Bookmarks — Auto-Tagging Extension

Smart Bookmarks is a Manifest V3 Google Chrome extension that automatically tags and extracts metadata for your bookmarks the moment you create them. It provides a clean, searchable interface for your bookmarks, with support for custom notes and auto-tagging based on page keywords.

## Features

- **Automated Metadata Extraction**: When you bookmark a page, the extension automatically extracts the title, page description, domain name, and tags (derived from keywords).
- **Live Tab Scraping & Fallback Fetching**: First tries to scrape the active page directly via content injection. If the tab isn't open, it falls back to a background page fetch.
- **Search Queries**: Instantly search your bookmarks by title, URL, description, tags, or custom notes.
- **Custom Inline Notes**: Write and save notes directly inside each bookmark's card.
- **One-click Deletion**: Easily remove unwanted bookmarks directly from the extension interface.

## Installation

1. **Clone or download** this repository to your computer:
   ```bash
   git clone https://github.com/KIJ-JIK/bookmark-manager.git
   ```
2. Open Google Chrome and go to `chrome://extensions/`.
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** in the top-left corner.
5. Select the `bookmark-manager` folder.

## Extension Permissions

The extension utilizes the following permissions in `manifest.json`:
- `bookmarks`: To listen to new bookmark events.
- `storage`: To save bookmark metadata locally on your browser.
- `activeTab` & `scripting`: To inject the scraping script into the active tab.
- `tabs`: To open links from within the popup.
- `<all_urls>` host permission: To fetch page metadata when the tab isn't active.

## Project Structure

```
├── icons/               # Extension icons (16px, 48px, 128px)
├── src/
│   ├── background.js    # Service worker (handles bookmark creation events)
│   ├── content.js       # Injected content script for page scraping
│   └── popup.js         # Controls the popup UI, search, and storage
├── manifest.json        # Extension manifest config (v3)
├── popup.css            # Styles for the popup interface
├── popup.html           # HTML for the popup interface
└── README.md
```
