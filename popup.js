// Popup script for Auto Shift Finder extension
class AutoShiftFinderPopup {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.loadSavedData();
        this.updateStatus();
    }

    initializeElements() {
        this.statusElement = document.getElementById('status');
        this.keywordsInput = document.getElementById('keywordsInput');
        this.keywordsList = document.getElementById('keywordsList');
        this.saveKeywordsBtn = document.getElementById('saveKeywords');
        this.exceptionKeywordsInput = document.getElementById('exceptionKeywordsInput');
        this.exceptionKeywordsList = document.getElementById('exceptionKeywordsList');
        this.saveExceptionKeywordsBtn = document.getElementById('saveExceptionKeywords');
        this.clickIntervalInput = document.getElementById('clickInterval');
        this.saveSettingsBtn = document.getElementById('saveSettings');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.clearDataBtn = document.getElementById('clearData');
    }

    bindEvents() {
        this.saveKeywordsBtn.addEventListener('click', () => this.saveKeywords());
        this.saveExceptionKeywordsBtn.addEventListener('click', () => this.saveExceptionKeywords());
        this.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        this.startBtn.addEventListener('click', () => this.startAutomation());
        this.stopBtn.addEventListener('click', () => this.stopAutomation());
        this.clearDataBtn.addEventListener('click', () => this.clearAllData());
    }

    async loadSavedData() {
        try {
            const result = await chrome.storage.local.get(['keywords', 'exceptionKeywords', 'isRunning', 'clickInterval']);
            
            if (result.keywords && result.keywords.length > 0) {
                this.keywordsInput.value = result.keywords.join('\n');
                this.updateKeywordsList(result.keywords);
            }
            
            if (result.exceptionKeywords && result.exceptionKeywords.length > 0) {
                this.exceptionKeywordsInput.value = result.exceptionKeywords.join('\n');
                this.updateExceptionKeywordsList(result.exceptionKeywords);
            }
            
            if (result.clickInterval) {
                this.clickIntervalInput.value = result.clickInterval;
            }
            
            if (result.isRunning) {
                this.updateStatus(true);
            }
        } catch (error) {
            console.error('Error loading saved data:', error);
        }
    }

    async saveKeywords() {
        const keywordsText = this.keywordsInput.value.trim();
        if (!keywordsText) {
            this.showNotification('Please enter at least one keyword', 'error');
            return;
        }

        const keywords = keywordsText.split('\n')
            .map(keyword => keyword.trim())
            .filter(keyword => keyword.length > 0);

        if (keywords.length === 0) {
            this.showNotification('Please enter at least one valid keyword', 'error');
            return;
        }

        try {
            await chrome.storage.local.set({ keywords });
            this.updateKeywordsList(keywords);
            this.showNotification(`Saved ${keywords.length} keyword(s)`, 'success');
        } catch (error) {
            console.error('Error saving keywords:', error);
            this.showNotification('Error saving keywords', 'error');
        }
    }

    async saveExceptionKeywords() {
        const exceptionKeywordsText = this.exceptionKeywordsInput.value.trim();
        if (!exceptionKeywordsText) {
            this.showNotification('Please enter at least one exception keyword', 'error');
            return;
        }

        const exceptionKeywords = exceptionKeywordsText.split('\n')
            .map(keyword => keyword.trim())
            .filter(keyword => keyword.length > 0);

        if (exceptionKeywords.length === 0) {
            this.showNotification('Please enter at least one valid exception keyword', 'error');
            return;
        }

        try {
            await chrome.storage.local.set({ exceptionKeywords });
            this.updateExceptionKeywordsList(exceptionKeywords);
            this.showNotification(`Saved ${exceptionKeywords.length} exception keyword(s)`, 'success');
        } catch (error) {
            console.error('Error saving exception keywords:', error);
            this.showNotification('Error saving exception keywords', 'error');
        }
    }

    async saveSettings() {
        const clickInterval = parseFloat(this.clickIntervalInput.value);
        
        if (isNaN(clickInterval) || clickInterval < 0.5 || clickInterval > 60) {
            this.showNotification('Please enter a valid interval between 0.5 and 60 seconds', 'error');
            return;
        }

        try {
            await chrome.storage.local.set({ clickInterval });
            this.showNotification(`Settings saved! Click interval: ${clickInterval} seconds`, 'success');
        } catch (error) {
            console.error('Error saving settings:', error);
            this.showNotification('Error saving settings', 'error');
        }
    }

    updateKeywordsList(keywords) {
        if (keywords.length === 0) {
            this.keywordsList.innerHTML = '<div style="text-align: center; color: #ccc; font-size: 12px;">No keywords saved</div>';
            return;
        }

        this.keywordsList.innerHTML = keywords.map(keyword => `
            <div class="keyword-item">
                <span>${this.escapeHtml(keyword)}</span>
                <button class="remove-keyword" data-keyword="${this.escapeHtml(keyword)}">×</button>
            </div>
        `).join('');

        // Add event listeners to remove buttons
        this.keywordsList.querySelectorAll('.remove-keyword').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const keywordToRemove = e.target.dataset.keyword;
                this.removeKeyword(keywordToRemove);
            });
        });
    }

    async removeKeyword(keywordToRemove) {
        try {
            const result = await chrome.storage.local.get(['keywords']);
            const keywords = result.keywords || [];
            const updatedKeywords = keywords.filter(keyword => keyword !== keywordToRemove);
            
            await chrome.storage.local.set({ keywords: updatedKeywords });
            this.keywordsInput.value = updatedKeywords.join('\n');
            this.updateKeywordsList(updatedKeywords);
            this.showNotification('Keyword removed', 'success');
        } catch (error) {
            console.error('Error removing keyword:', error);
            this.showNotification('Error removing keyword', 'error');
        }
    }

    updateExceptionKeywordsList(exceptionKeywords) {
        if (exceptionKeywords.length === 0) {
            this.exceptionKeywordsList.innerHTML = '<div style="text-align: center; color: #ccc; font-size: 13px; font-style: italic;">No exception keywords saved</div>';
            return;
        }

        this.exceptionKeywordsList.innerHTML = exceptionKeywords.map(keyword => `
            <div class="keyword-item">
                <span>${this.escapeHtml(keyword)}</span>
                <button class="remove-keyword" data-exception-keyword="${this.escapeHtml(keyword)}">×</button>
            </div>
        `).join('');

        // Add event listeners to remove buttons
        this.exceptionKeywordsList.querySelectorAll('.remove-keyword').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const exceptionKeywordToRemove = e.target.dataset.exceptionKeyword;
                this.removeExceptionKeyword(exceptionKeywordToRemove);
            });
        });
    }

    async removeExceptionKeyword(exceptionKeywordToRemove) {
        try {
            const result = await chrome.storage.local.get(['exceptionKeywords']);
            const exceptionKeywords = result.exceptionKeywords || [];
            const updatedExceptionKeywords = exceptionKeywords.filter(keyword => keyword !== exceptionKeywordToRemove);
            
            await chrome.storage.local.set({ exceptionKeywords: updatedExceptionKeywords });
            this.exceptionKeywordsInput.value = updatedExceptionKeywords.join('\n');
            this.updateExceptionKeywordsList(updatedExceptionKeywords);
            this.showNotification('Exception keyword removed', 'success');
        } catch (error) {
            console.error('Error removing exception keyword:', error);
            this.showNotification('Error removing exception keyword', 'error');
        }
    }

    async startAutomation() {
        try {
            const result = await chrome.storage.local.get(['keywords', 'exceptionKeywords', 'clickInterval']);
            if (!result.keywords || result.keywords.length === 0) {
                this.showNotification('Please save some keywords first', 'error');
                return;
            }

            // Get the active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            // Send message to content script to start automation
            await chrome.tabs.sendMessage(tab.id, {
                action: 'startAutomation',
                keywords: result.keywords,
                exceptionKeywords: result.exceptionKeywords || [],
                clickInterval: result.clickInterval || 2 // Default to 2 seconds if not set
            });

            // Update storage to reflect running state
            await chrome.storage.local.set({ isRunning: true });
            this.updateStatus(true);
            this.showNotification('Automation started!', 'success');
        } catch (error) {
            console.error('Error starting automation:', error);
            this.showNotification('Error starting automation. Make sure you are on a valid page.', 'error');
        }
    }

    async stopAutomation() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            // Send message to content script to stop automation
            await chrome.tabs.sendMessage(tab.id, {
                action: 'stopAutomation'
            });

            // Update storage to reflect stopped state
            await chrome.storage.local.set({ isRunning: false });
            this.updateStatus(false);
            this.showNotification('Automation stopped', 'success');
        } catch (error) {
            console.error('Error stopping automation:', error);
            this.showNotification('Error stopping automation', 'error');
        }
    }

    async clearAllData() {
        if (!confirm('Are you sure you want to clear all saved data?')) {
            return;
        }

        try {
            await chrome.storage.local.clear();
            this.keywordsInput.value = '';
            this.updateKeywordsList([]);
            this.updateStatus(false);
            this.showNotification('All data cleared', 'success');
        } catch (error) {
            console.error('Error clearing data:', error);
            this.showNotification('Error clearing data', 'error');
        }
    }

    updateStatus(isRunning) {
        if (isRunning) {
            this.statusElement.textContent = 'Running';
            this.statusElement.className = 'status running';
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
        } else {
            this.statusElement.textContent = 'Stopped';
            this.statusElement.className = 'status stopped';
            this.startBtn.disabled = false;
            this.stopBtn.disabled = true;
        }
    }

    showNotification(message, type = 'info') {
        // Create a temporary notification element
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 16px;
            border-radius: 6px;
            color: white;
            font-size: 14px;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            background: ${type === 'success' ? '#00b894' : type === 'error' ? '#e17055' : '#74b9ff'};
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AutoShiftFinderPopup();
});
