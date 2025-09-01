// Background service worker for TabTidy extension
// This file handles the core functionality of the extension

// Initialize extension on installation
chrome.runtime.onInstalled.addListener(() => {
    // Set default settings
    chrome.storage.local.set({
      settings: {
        reminderInterval: 60, // minutes
        autoArchiveDays: 7, // days
        enableReminders: true,
        enableAutoCategorization: true,
        apiKey: '',
        categories: ['Work', 'Shopping', 'Research', 'Entertainment', 'Social Media', 'News', 'Read Later', 'Other']
      },
      archivedTabs: [],
      tabCategories: {},
      lastReminderTime: Date.now(),
      lastArchiveTime: Date.now()
    });
  
    // Set up periodic reminders
    chrome.alarms.create('tabReminder', {
      delayInMinutes: 60,
      periodInMinutes: 60
    });
  
    // Set up daily archiving
    chrome.alarms.create('dailyArchive', {
      delayInMinutes: 1440, // 24 hours
      periodInMinutes: 1440
    });
  
    console.log('TabTidy extension installed successfully');
  });
  
  // Listen for alarm events
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'tabReminder') {
      checkAndSendReminders();
    } else if (alarm.name === 'dailyArchive') {
      archiveOldTabs();
    }
  });
  
  // Listen for tab updates to categorize new tabs
  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
      chrome.storage.local.get(['settings', 'tabCategories'], (result) => {
        if (result.settings.enableAutoCategorization) {
          // Check if tab is already categorized
          if (!result.tabCategories[tabId]) {
            categorizeTab(tabId, tab.url, result.settings);
          }
        }
      });
    }
  });
  
  // Listen for tab removal to clean up categories
  chrome.tabs.onRemoved.addListener((tabId) => {
    chrome.storage.local.get('tabCategories', (result) => {
      const categories = result.tabCategories || {};
      delete categories[tabId];
      chrome.storage.local.set({ tabCategories: categories });
    });
  });
  
  // Function to categorize a tab using AI
  async function categorizeTab(tabId, url, settings) {
    if (!settings.apiKey) {
      // If no API key, use simple rule-based categorization
      const category = simpleCategorization(url);
      saveTabCategory(tabId, category);
      return;
    }
  
    try {
      // Prepare the prompt for AI
      const prompt = `Categorize this URL: "${url}" into one of these categories: ${settings.categories.join(', ')}. Respond with only the category name.`;
      
      // Call AI API (simulated here)
      const category = await callAICategorization(prompt, settings.apiKey);
      
      // Save the category
      saveTabCategory(tabId, category);
    } catch (error) {
      console.error('Error categorizing tab:', error);
      // Fallback to simple categorization
      const category = simpleCategorization(url);
      saveTabCategory(tabId, category);
    }
  }
  
  // Function to save tab category
  function saveTabCategory(tabId, category) {
    chrome.storage.local.get('tabCategories', (result) => {
      const categories = result.tabCategories || {};
      categories[tabId] = category;
      chrome.storage.local.set({ tabCategories: categories });
    });
  }
  
  // Simple rule-based categorization as fallback
  function simpleCategorization(url) {
    const lowerUrl = url.toLowerCase();
    
    if (lowerUrl.includes('amazon') || lowerUrl.includes('ebay') || lowerUrl.includes('shop')) {
      return 'Shopping';
    } else if (lowerUrl.includes('github') || lowerUrl.includes('stackoverflow') || lowerUrl.includes('documentation')) {
      return 'Work';
    } else if (lowerUrl.includes('youtube') || lowerUrl.includes('netflix') || lowerUrl.includes('twitch')) {
      return 'Entertainment';
    } else if (lowerUrl.includes('facebook') || lowerUrl.includes('twitter') || lowerUrl.includes('instagram')) {
      return 'Social Media';
    } else if (lowerUrl.includes('reddit') || lowerUrl.includes('news') || lowerUrl.includes('bbc') || lowerUrl.includes('cnn')) {
      return 'News';
    } else if (lowerUrl.includes('wikipedia') || lowerUrl.includes('research') || lowerUrl.includes('scholar')) {
      return 'Research';
    } else if (lowerUrl.includes('readlater') || lowerUrl.includes('pocket') || lowerUrl.includes('instapaper')) {
      return 'Read Later';
    } else {
      return 'Other';
    }
  }
  
  // Simulated AI categorization API call
  async function callAICategorization(prompt, apiKey) {
    // In a real implementation, this would call OpenAI or another AI service
    // For this example, we'll simulate the API call with a timeout
    
    return new Promise((resolve) => {
      setTimeout(() => {
        // Extract domain from prompt for simple categorization
        const urlMatch = prompt.match(/URL: "([^"]+)"/);
        if (urlMatch && urlMatch[1]) {
          const url = urlMatch[1];
          resolve(simpleCategorization(url));
        } else {
          resolve('Other');
        }
      }, 500);
    });
  }
  
  // Function to check and send reminders
  function checkAndSendReminders() {
    chrome.storage.local.get(['settings', 'tabCategories', 'lastReminderTime'], (result) => {
      if (!result.settings.enableReminders) return;
      
      const now = Date.now();
      const lastReminder = result.lastReminderTime || 0;
      const reminderInterval = result.settings.reminderInterval * 60 * 1000; // Convert to milliseconds
      
      if (now - lastReminder > reminderInterval) {
        // Get all open tabs
        chrome.tabs.query({}, (tabs) => {
          const tabCount = tabs.length;
          const categories = result.tabCategories || {};
          
          // Count tabs by category
          const categoryCounts = {};
          Object.values(categories).forEach(category => {
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
          });
          
          // Create reminder message based on tab counts
          let message = `You have ${tabCount} open tabs. `;
          
          // Add specific category reminders
          if (categoryCounts['Read Later'] > 5) {
            message += `Consider closing some of your ${categoryCounts['Read Later']} 'read later' tabs. `;
          }
          
          if (tabCount > 20) {
            message += `Closing unused tabs will speed up your browser.`;
          }
          
          // Send notification
          chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: 'TabTidy Reminder',
            message: message
          });
          
          // Update last reminder time
          chrome.storage.local.set({ lastReminderTime: now });
        });
      }
    });
  }
  
  // Function to archive old tabs
  function archiveOldTabs() {
    chrome.storage.local.get(['settings', 'archivedTabs', 'lastArchiveTime'], (result) => {
      const now = Date.now();
      const lastArchive = result.lastArchiveTime || 0;
      const archiveInterval = result.settings.autoArchiveDays * 24 * 60 * 60 * 1000; // Convert to milliseconds
      
      if (now - lastArchive > archiveInterval) {
        // Get all tabs
        chrome.tabs.query({}, (tabs) => {
          const archivedTabs = result.archivedTabs || [];
          const categories = result.tabCategories || {};
          
          // Archive tabs that haven't been accessed recently
          tabs.forEach(tab => {
            const tabAge = now - tab.lastAccessed;
            const archiveThreshold = result.settings.autoArchiveDays * 24 * 60 * 60 * 1000;
            
            if (tabAge > archiveThreshold) {
              // Add to archive
              archivedTabs.push({
                id: tab.id,
                url: tab.url,
                title: tab.title,
                category: categories[tab.id] || 'Other',
                archivedAt: now,
                favIconUrl: tab.favIconUrl
              });
              
              // Close the tab
              chrome.tabs.remove(tab.id);
            }
          });
          
          // Save archived tabs
          chrome.storage.local.set({ 
            archivedTabs: archivedTabs,
            lastArchiveTime: now
          });
          
          // Send notification about archived tabs
          if (archivedTabs.length > 0) {
            chrome.notifications.create({
              type: 'basic',
              iconUrl: 'icons/icon48.png',
              title: 'TabTidy Archive',
              message: `Archived ${archivedTabs.length} old tabs to free up memory.`
            });
          }
        });
      }
    });
  }
  
  // Listen for messages from popup or other parts of the extension
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
      case 'categorizeAllTabs':
        categorizeAllTabs();
        sendResponse({ success: true });
        break;
        
      case 'archiveTab':
        archiveTab(request.tabId);
        sendResponse({ success: true });
        break;
        
      case 'restoreTab':
        restoreTab(request.archivedTab);
        sendResponse({ success: true });
        break;
        
      case 'updateSettings':
        updateSettings(request.settings);
        sendResponse({ success: true });
        break;
        
      case 'getStats':
        getExtensionStats().then(stats => sendResponse(stats));
        return true; // Indicates async response
        
      default:
        sendResponse({ success: false, error: 'Unknown action' });
    }
  });
  
  // Function to categorize all open tabs
  async function categorizeAllTabs() {
    chrome.storage.local.get(['settings'], (result) => {
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
          if (tab.url) {
            categorizeTab(tab.id, tab.url, result.settings);
          }
        });
      });
    });
  }
  
  // Function to archive a specific tab
  function archiveTab(tabId) {
    chrome.tabs.get(tabId, (tab) => {
      if (chrome.runtime.lastError) {
        console.error('Error getting tab:', chrome.runtime.lastError);
        return;
      }
      
      chrome.storage.local.get(['settings', 'archivedTabs', 'tabCategories'], (result) => {
        const archivedTabs = result.archivedTabs || [];
        const categories = result.tabCategories || {};
        
        // Add to archive
        archivedTabs.push({
          id: tab.id,
          url: tab.url,
          title: tab.title,
          category: categories[tab.id] || 'Other',
          archivedAt: Date.now(),
          favIconUrl: tab.favIconUrl
        });
        
        // Save archived tabs
        chrome.storage.local.set({ archivedTabs: archivedTabs });
        
        // Close the tab
        chrome.tabs.remove(tabId);
        
        // Clean up category mapping
        delete categories[tabId];
        chrome.storage.local.set({ tabCategories: categories });
      });
    });
  }
  
  // Function to restore an archived tab
  function restoreTab(archivedTab) {
    chrome.tabs.create({ url: archivedTab.url }, (tab) => {
      // Remove from archive
      chrome.storage.local.get('archivedTabs', (result) => {
        const archivedTabs = result.archivedTabs || [];
        const updatedArchive = archivedTabs.filter(t => t.id !== archivedTab.id);
        chrome.storage.local.set({ archivedTabs: updatedArchive });
        
        // Restore category if it exists
        chrome.storage.local.get('tabCategories', (result) => {
          const categories = result.tabCategories || {};
          categories[tab.id] = archivedTab.category;
          chrome.storage.local.set({ tabCategories: categories });
        });
      });
    });
  }
  
  // Function to update settings
  function updateSettings(newSettings) {
    chrome.storage.local.get('settings', (result) => {
      const updatedSettings = { ...result.settings, ...newSettings };
      chrome.storage.local.set({ settings: updatedSettings });
      
      // Update alarms if reminder interval changed
      if (newSettings.reminderInterval !== undefined) {
        chrome.alarms.clear('tabReminder');
        chrome.alarms.create('tabReminder', {
          delayInMinutes: newSettings.reminderInterval,
          periodInMinutes: newSettings.reminderInterval
        });
      }
    });
  }
  
  // Function to get extension statistics
  async function getExtensionStats() {
    return new Promise((resolve) => {
      chrome.tabs.query({}, (tabs) => {
        chrome.storage.local.get(['archivedTabs', 'tabCategories', 'settings'], (result) => {
          const categories = result.tabCategories || {};
          const archivedTabs = result.archivedTabs || [];
          
          // Count tabs by category
          const categoryCounts = {};
          Object.values(categories).forEach(category => {
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
          });
          
          resolve({
            totalTabs: tabs.length,
            archivedTabsCount: archivedTabs.length,
            categoryCounts: categoryCounts
          });
        });
      });
    });
  }