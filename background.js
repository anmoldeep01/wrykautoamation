// Background service worker for Auto Shift Finder extension
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'sendNotification') {
        sendNotification(message.title, message.message);
        sendResponse({ success: true });
    }
});

function sendNotification(title, message) {
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon48.png',
        title: title,
        message: message,
        priority: 2
    });
}

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('Auto Shift Finder extension installed');
        
        // Initialize default settings
        chrome.storage.local.set({
            keywords: [],
            isRunning: false
        });
    }
});

// Handle extension startup
chrome.runtime.onStartup.addListener(() => {
    console.log('Auto Shift Finder extension started');
});

// Handle tab updates to check if automation should continue
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        // Check if automation should be running on this tab
        chrome.storage.local.get(['isRunning'], (result) => {
            if (result.isRunning) {
                // Send message to content script to check if it should continue
                chrome.tabs.sendMessage(tabId, {
                    action: 'checkRunningState'
                }).catch(() => {
                    // Content script might not be ready yet, ignore error
                });
            }
        });
    }
});
