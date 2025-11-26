# Dihadi-scheduler Chrome Extension

A Chrome extension that automatically finds and clicks on keywords on web pages. Perfect for monitoring shift availability or any other keyword-based automation tasks.

## Features

- 🔍 **Automatic Find Button Clicking**: Automatically clicks on the find button (`.cx-button-group > .btn`) unlimited times until keywords are found
- 📝 **Keyword Monitoring**: Continuously monitors the page for specified keywords using regex/text matching
- 🖱️ **Smart Clicking**: Automatically clicks on found keywords when detected
- 🔔 **Notifications**: Sends browser notifications when keywords are found and clicked
- 💾 **Data Persistence**: Stores keywords and settings using Chrome's storage API
- 🎨 **Modern UI**: Beautiful, responsive popup interface with real-time status updates
- ⚡ **Efficient**: Optimized performance with configurable delays and limits
- 🔊 **Sound Notifications**: Plays custom notification sound when keywords are found
- 🔔 **Browser Notifications**: Sends browser notifications for keyword found and completion

## Installation

### Method 1: Load Unpacked Extension (Recommended)

1. **Download the Extension Files**
   - Download all the files from this repository to a folder on your computer

2. **Generate Icons** (if needed)
   - Open `create_icons.html` in your browser
   - Click "Download Icons" to generate the required icon files
   - Save the downloaded icons in the same folder as the extension files

3. **Load Extension in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in the top right)
   - Click "Load unpacked"
   - Select the folder containing your extension files

4. **Grant Permissions**
   - The extension will request permissions for notifications and storage
   - Click "Allow" when prompted

### Method 2: Manual Icon Creation

If you prefer to create your own icons:
- Create PNG files named `icon16.png`, `icon48.png`, and `icon128.png`
- Place them in the extension folder
- Icons should be 16x16, 48x48, and 128x128 pixels respectively

### Custom Notification Sound

To use your own notification sound:
- Replace the `notification.mp3` file with your own MP3 file
- Keep the same filename: `notification.mp3`
- The sound will play when keywords are found and when automation completes

## Usage

### Setting Up Keywords

1. **Open the Extension**
   - Click the extension icon in your Chrome toolbar
   - The popup will open with the main interface

2. **Add Keywords**
   - In the "Keywords" text area, enter one keyword per line
   - Example:
     ```
     shift
     available
     open
     position
     ```
   - Click "💾 Save Keywords" to store them

3. **Manage Keywords**
   - View saved keywords in the "Saved Keywords" section
   - Click the "×" button next to any keyword to remove it
   - Use "🗑️ Clear All Data" to reset everything

### Starting Automation

1. **Navigate to Target Page**
   - Go to the webpage where you want to monitor for keywords
   - Make sure the page has the find button (`.cx-button-group > .btn`) if you want automatic clicking

2. **Configure Settings (Optional)**
   - Set the click interval for the find button (0.5-60 seconds)
   - Click "⚙️ Save Settings" to store your preferences
   - Default interval is 2 seconds if not set

3. **Start Monitoring**
   - Click "▶️ Start" in the extension popup
   - The extension will begin searching for your keywords

4. **Monitor Progress**
   - The status will show "Running" when active
   - Status messages will appear on the webpage showing progress
   - Check the browser console for detailed logs

### How It Works

1. **Find Button Phase**
   - The extension looks for a button matching `.cx-button-group > .btn`
   - If found, it automatically clicks this button unlimited times
   - Customizable interval between clicks (0.5-60 seconds)

2. **Page Monitoring Phase**
   - After find button attempts (or if no button found), switches to page monitoring
   - Scans the entire page content every second for your keywords
   - Uses case-insensitive matching

3. **Keyword Detection**
   - When a keyword is found, the extension looks for clickable elements containing it
   - Prioritizes buttons, links, and other interactive elements
   - Falls back to any clickable element containing the keyword

4. **Action & Notification**
   - Automatically clicks on the found keyword element
   - Sends a browser notification
   - Stops the automation

### Stopping Automation

- Click "⏹️ Stop" in the extension popup
- The automation will immediately stop and clear any status messages

## Configuration

### Timing Settings

You can modify the timing settings in the extension popup:

- **Click Interval**: Set the time between find button clicks (0.5-60 seconds)
- **Default**: 2 seconds if not configured
- **Unlimited Clicks**: The extension will click the find button unlimited times until keywords are found

You can also modify the monitoring delay in `content.js`:

```javascript
this.monitoringDelay = 1000; // Delay between page monitoring checks (1 second)
```

### CSS Selector

The find button selector can be modified in `content.js`:

```javascript
this.findButton = document.querySelector('.cx-button-group > .btn');
```

## File Structure

```
dihadi-scheduler/
├── manifest.json          # Extension manifest
├── popup.html            # Extension popup interface
├── popup.js              # Popup functionality
├── content.js            # Content script for page automation
├── background.js         # Background service worker
├── icon16.png           # 16x16 icon
├── icon48.png           # 48x48 icon
├── icon128.png          # 128x128 icon
├── notification.mp3     # Notification sound file (replace with your own)
├── create_icons.html    # Icon generator utility
└── README.md            # This file
```

## Permissions

The extension requires the following permissions:

- `activeTab`: To interact with the current webpage
- `storage`: To save keywords and settings
- `notifications`: To send browser notifications
- `scripting`: To inject content scripts
- `<all_urls>`: To work on any website

## Troubleshooting

### Extension Not Working

1. **Check Console Logs**
   - Open Developer Tools (F12)
   - Look for any error messages in the Console tab
   - The extension logs detailed information about its operation

2. **Verify Permissions**
   - Go to `chrome://extensions/`
   - Find your extension and click "Details"
   - Ensure all permissions are granted

3. **Check Page Compatibility**
   - Make sure the target page loads completely
   - Verify the find button selector matches the page structure

### Keywords Not Found

1. **Check Keyword Format**
   - Ensure keywords are entered correctly (one per line)
   - Try using simpler, more common words
   - Check for typos or extra spaces

2. **Page Structure**
   - The extension searches the entire page text
   - If keywords are in images or special elements, they won't be detected
   - Try refreshing the page and starting again

### Find Button Not Working

1. **CSS Selector**
   - The default selector is `.cx-button-group > .btn`
   - If your page uses a different structure, modify the selector in `content.js`
   - Use browser dev tools to inspect the find button and get the correct selector

2. **Button State**
   - Some buttons may be disabled or hidden
   - The extension will automatically switch to page monitoring if the button isn't found

## Development

### Making Changes

1. **Modify Files**
   - Edit the JavaScript files as needed
   - Update the popup HTML/CSS for UI changes

2. **Reload Extension**
   - Go to `chrome://extensions/`
   - Click the refresh icon on your extension
   - Or click "Reload" in the extension details

3. **Test Changes**
   - Open a test page
   - Use the extension and check console logs
   - Verify all functionality works as expected

### Debugging

- Use `console.log()` statements in content.js for debugging
- Check the browser console for detailed logs
- Use Chrome DevTools to inspect the extension popup

## License

This extension is provided as-is for educational and personal use. Please ensure you comply with the terms of service of any websites you use this extension on.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the console logs for error messages
3. Verify all files are present and properly configured

---

**Note**: This extension is designed for legitimate automation tasks. Please use responsibly and in accordance with website terms of service.
