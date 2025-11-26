// Content script for Auto Shift Finder extension
class AutoShiftFinder {
    constructor() {
        this.isRunning = false;
        this.keywords = [];
        this.exceptionKeywords = [];
        this.findButton = null;
        this.monitoringInterval = null;
        this.mutationObserver = null; // DOM monitoring
        this.clickAttempts = 0;
        this.clickDelay = 2000; // Default delay between find button clicks (2 seconds)
        this.monitoringDelay = 1000; // Delay between page monitoring checks (1 second)
        this.notificationSound = null;
        
        this.initialize();
    }

    initialize() {
        // Listen for messages from popup
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message.action === 'startAutomation') {
                this.startAutomation(message.keywords, message.exceptionKeywords, message.clickInterval);
                sendResponse({ success: true });
            } else if (message.action === 'stopAutomation') {
                this.stopAutomation();
                sendResponse({ success: true });
            }
        });

        // Initialize notification sound
        this.initializeNotificationSound();

        // Check if automation should be running on page load
        this.checkRunningState();
    }

    async checkRunningState() {
        try {
            const result = await chrome.storage.local.get(['isRunning', 'keywords']);
            if (result.isRunning && result.keywords) {
                this.startAutomation(result.keywords);
            }
        } catch (error) {
            console.error('Error checking running state:', error);
        }
    }

    async startAutomation(keywords, exceptionKeywords, clickInterval) {
        if (this.isRunning) {
            console.log('Automation is already running');
            return;
        }

        this.keywords = keywords;
        this.exceptionKeywords = exceptionKeywords || [];
        this.clickDelay = (clickInterval || 2) * 1000; // Convert seconds to milliseconds
        this.isRunning = true;
        this.clickAttempts = 0;
        
        console.log('Starting automation with keywords:', keywords, 'exception keywords:', exceptionKeywords, 'click interval:', clickInterval, 'seconds');
        this.showStatusMessage(`Automation started - searching for keywords (${clickInterval}s intervals)...`, 'info');
        
        // Start the automation process
        this.startFindButtonClicking();
    }

    stopAutomation() {
        if (!this.isRunning) {
            console.log('Automation is not running');
            return;
        }

        this.isRunning = false;
        this.clickAttempts = 0;
        
        // Clear intervals
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
        }
        
        // Disconnect DOM observer
        if (this.mutationObserver) {
            this.mutationObserver.disconnect();
            this.mutationObserver = null;
        }
        
        console.log('Automation stopped');
        this.showStatusMessage('Automation stopped', 'warning');
        this.removeStatusMessage();
    }

    startFindButtonClicking() {
        if (!this.isRunning) return;

        console.log('Looking for find button...');
        
        // Try to find the button using the specified CSS selector
        this.findButton = document.querySelector('.cx-button-group > .btn');
        
        if (this.findButton) {
            console.log('Find button found, starting to click...');
            this.clickFindButton();
        } else {
            console.log('Find button not found, starting page monitoring...');
            this.startPageMonitoring();
        }
    }

    clickFindButton() {
        if (!this.isRunning) {
            return;
        }

        this.clickAttempts++;
        console.log(`Clicking find button (attempt ${this.clickAttempts} - unlimited)`);
        
        // Click the find button
        this.findButton.click();
        
        // Wait for the specified interval and then check if any keywords appeared
        setTimeout(() => {
            if (this.isRunning) {
                const foundKeyword = this.findKeywordOnPage();
                if (foundKeyword) {
                    if (foundKeyword.type === 'exception') {
                        // Exception keyword found - automation already stopped in handleExceptionKeywordFound
                        return;
                    } else if (foundKeyword.type === 'regular') {
                        this.handleKeywordFound(foundKeyword);
                    }
                } else {
                    // Continue clicking if no keyword found (unlimited)
                    this.clickFindButton();
                }
            }
        }, this.clickDelay);
    }

    startPageMonitoring() {
        if (!this.isRunning) return;

        console.log('Starting page monitoring...');
        this.showStatusMessage('Monitoring page for keywords...', 'info');
        
        // Check immediately
        this.checkForKeywords();
        
        // Set up interval for continuous monitoring (polling fallback)
        this.monitoringInterval = setInterval(() => {
            if (this.isRunning) {
                this.checkForKeywords();
            }
        }, this.monitoringDelay);
        
        // Start DOM monitoring for real-time detection
        this.startDOMMonitoring();
    }

    startDOMMonitoring() {
        if (!this.isRunning) return;

        console.log('Starting DOM monitoring...');
        
        // Create MutationObserver to watch for DOM changes
        this.mutationObserver = new MutationObserver((mutations) => {
            if (!this.isRunning) return;
            
            // Check if any mutations added new content
            let hasNewContent = false;
            for (const mutation of mutations) {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    hasNewContent = true;
                    break;
                }
                if (mutation.type === 'characterData') {
                    hasNewContent = true;
                    break;
                }
            }
            
            // If new content was added, check for keywords
            if (hasNewContent) {
                console.log('DOM change detected, checking for keywords...');
                this.checkForKeywords();
            }
        });
        
        // Start observing the document body for changes
        this.mutationObserver.observe(document.body, {
            childList: true,      // Watch for new/removed nodes
            subtree: true,        // Watch all descendants
            characterData: true,  // Watch for text changes
            attributes: false     // Don't watch attribute changes (too noisy)
        });
        
        console.log('DOM monitoring active');
    }

    checkForKeywords() {
        if (!this.isRunning) return;

        const foundKeyword = this.findKeywordOnPage();
        if (foundKeyword) {
            if (foundKeyword.type === 'exception') {
                // Exception keyword found - automation already stopped in handleExceptionKeywordFound
                return;
            } else if (foundKeyword.type === 'regular') {
                this.handleKeywordFound(foundKeyword);
            }
        }
    }

    findKeywordOnPage() {
        // Get all text content from the page
        const pageText = document.body.innerText || document.body.textContent || '';
        
        // First check for exception keywords (these stop automation immediately)
        // Only check if exception keywords are provided
        if (this.exceptionKeywords && this.exceptionKeywords.length > 0) {
            for (const exceptionKeyword of this.exceptionKeywords) {
                if (pageText.toLowerCase().includes(exceptionKeyword.toLowerCase())) {
                    console.log(`Exception keyword found: ${exceptionKeyword}`);
                    this.handleExceptionKeywordFound(exceptionKeyword);
                    return { type: 'exception', keyword: exceptionKeyword };
                }
            }
        }
        
        // Then check for regular keywords
        for (const keyword of this.keywords) {
            if (pageText.toLowerCase().includes(keyword.toLowerCase())) {
                console.log(`Keyword found: ${keyword}`);
                
                // Try to find a clickable element containing this keyword
                const clickableElement = this.findClickableElement(keyword);
                if (clickableElement) {
                    return { type: 'regular', keyword, element: clickableElement };
                }
            }
        }
        
        return null;
    }

    findClickableElement(keyword) {
        // Look for various types of clickable elements that might contain the keyword
        const selectors = [
            'a', 'button', 'input[type="button"]', 'input[type="submit"]',
            '[role="button"]', '[onclick]', '.btn', '.button', '.clickable',
            'div[style*="cursor: pointer"]', 'span[style*="cursor: pointer"]'
        ];

        for (const selector of selectors) {
            const elements = document.querySelectorAll(selector);
            for (const element of elements) {
                const elementText = element.innerText || element.textContent || '';
                if (elementText.toLowerCase().includes(keyword.toLowerCase())) {
                    // Check if element is visible and clickable
                    if (this.isElementClickable(element)) {
                        return element;
                    }
                }
            }
        }

        // If no specific clickable element found, look for any element containing the keyword
        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );

        let node;
        while (node = walker.nextNode()) {
            if (node.textContent.toLowerCase().includes(keyword.toLowerCase())) {
                const parent = node.parentElement;
                if (parent && this.isElementClickable(parent)) {
                    return parent;
                }
            }
        }

        return null;
    }

    isElementClickable(element) {
        if (!element) return false;

        const style = window.getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        
        // Check if element is visible
        if (style.display === 'none' || style.visibility === 'hidden' || 
            rect.width === 0 || rect.height === 0) {
            return false;
        }

        // Check if element is in viewport
        if (rect.top < 0 || rect.left < 0 || 
            rect.bottom > window.innerHeight || rect.right > window.innerWidth) {
            return false;
        }

        return true;
    }

    handleExceptionKeywordFound(exceptionKeyword) {
        if (!this.isRunning) return;

        console.log(`Handling found exception keyword: ${exceptionKeyword}`);
        this.showStatusMessage(`Exception keyword found: ${exceptionKeyword} - Stopping automation`, 'error');
        
        // Play notification sound
        this.playNotificationSound();
        
        // Send notification about exception keyword found
        this.sendNotification(`Exception keyword found: ${exceptionKeyword}`, true);
        
        // Stop automation immediately without clicking anything
        this.stopAutomation();
    }

    handleKeywordFound(keywordData) {
        if (!this.isRunning) return;

        console.log(`Handling found keyword: ${keywordData.keyword}`);
        this.showStatusMessage(`Keyword found: ${keywordData.keyword}`, 'success');
        
        // Play notification sound when keyword is found
        this.playNotificationSound();
        
        // Send notification about keyword found
        this.sendNotification(keywordData.keyword, false);
        
        // Click on the found element
        try {
            keywordData.element.click();
            console.log('Successfully clicked on keyword element');
            this.showStatusMessage(`Clicked on: ${keywordData.keyword}`, 'success');
            
            // Wait a bit for the page to respond, then click "Schedule Me" button
            setTimeout(() => {
                this.clickScheduleMeButton();
            }, 500); // Wait 0.5 seconds before looking for Schedule Me button
            
        } catch (error) {
            console.error('Error clicking on element:', error);
            this.showStatusMessage(`Error clicking on: ${keywordData.keyword}`, 'error');
            this.stopAutomation();
        }
    }

    clickScheduleMeButton() {
        if (!this.isRunning) return;

        console.log('Looking for Schedule Me button...');
        this.showStatusMessage('Looking for Schedule Me button...', 'info');
        
        // Try to find the Schedule Me button using the specified CSS selector
        const scheduleMeButton = document.querySelector('.btn-group:nth-child(2) > .btn');
        
        if (scheduleMeButton) {
            console.log('Schedule Me button found, clicking...');
            this.showStatusMessage('Schedule Me button found, clicking...', 'info');
            
            try {
                scheduleMeButton.click();
                console.log('Successfully clicked Schedule Me button');
                this.showStatusMessage('Successfully clicked Schedule Me button!', 'success');
                
                // Play notification sound for completion
                this.playNotificationSound();
                
                // Send notification about successful completion
                this.sendNotification('Automation completed successfully', true);
                
                // Stop the automation after successful completion
                setTimeout(() => {
                    this.stopAutomation();
                }, 1000);
                
            } catch (error) {
                console.error('Error clicking Schedule Me button:', error);
                this.showStatusMessage('Error clicking Schedule Me button', 'error');
                this.stopAutomation();
            }
        } else {
            console.log('Schedule Me button not found');
            this.showStatusMessage('Schedule Me button not found', 'warning');
            
            // Try again after a short delay in case the button appears later
            setTimeout(() => {
                if (this.isRunning) {
                    this.clickScheduleMeButton();
                }
            }, 1000);
        }
    }

    initializeNotificationSound() {
        try {
            // Create audio element for notification sound
            this.notificationSound = new Audio(chrome.runtime.getURL('notification.mp3'));
            this.notificationSound.volume = 0.7; // Set volume to 70%
            console.log('Notification sound initialized');
        } catch (error) {
            console.error('Error initializing notification sound:', error);
        }
    }

    playNotificationSound() {
        try {
            if (this.notificationSound) {
                this.notificationSound.currentTime = 0; // Reset to beginning
                this.notificationSound.play().catch(error => {
                    console.error('Error playing notification sound:', error);
                });
            }
        } catch (error) {
            console.error('Error playing notification sound:', error);
        }
    }

    async sendNotification(keyword, isCompletion = false) {
        try {
            const title = isCompletion ? 'Automation Complete!' : 'Keyword Found!';
            const message = isCompletion 
                ? `Successfully completed automation for keyword: ${keyword}`
                : `Found and clicked on keyword: ${keyword}`;
            
            await chrome.runtime.sendMessage({
                action: 'sendNotification',
                title: title,
                message: message
            });
        } catch (error) {
            console.error('Error sending notification:', error);
        }
    }

    showStatusMessage(message, type = 'info') {
        this.removeStatusMessage();
        
        const statusDiv = document.createElement('div');
        statusDiv.id = 'auto-shift-finder-status';
        statusDiv.textContent = message;
        statusDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 16px;
            border-radius: 8px;
            color: white;
            font-family: Arial, sans-serif;
            font-size: 14px;
            font-weight: 600;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            background: ${type === 'success' ? '#00b894' : 
                         type === 'error' ? '#e17055' : 
                         type === 'warning' ? '#fdcb6e' : '#74b9ff'};
            animation: slideIn 0.3s ease;
        `;

        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(statusDiv);
        
        // Auto-remove after 5 seconds for info messages
        if (type === 'info') {
            setTimeout(() => {
                this.removeStatusMessage();
            }, 5000);
        }
    }

    removeStatusMessage() {
        const existingStatus = document.getElementById('auto-shift-finder-status');
        if (existingStatus) {
            existingStatus.remove();
        }
    }
}

// Initialize the automation when the content script loads
const autoShiftFinder = new AutoShiftFinder();
