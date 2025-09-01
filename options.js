// Options JavaScript for TabTidy extension
// This file handles the functionality of the settings page

document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const closeBtn = document.getElementById('closeBtn');
    
    // Reminder settings
    const enableRemindersToggle = document.getElementById('enableRemindersToggle');
    const reminderIntervalRange = document.getElementById('reminderIntervalRange');
    const reminderIntervalValue = document.getElementById('reminderIntervalValue');
    
    // Categorization settings
    const enableAutoCategorizationToggle = document.getElementById('enableAutoCategorizationToggle');
    const apiKeyInput = document.getElementById('apiKeyInput');
    const apiKeyVisibilityToggle = document.getElementById('apiKeyVisibilityToggle');
    const categoriesContainer = document.getElementById('categoriesContainer');
    const addCategoryInput = document.getElementById('addCategoryInput');
    const addCategoryBtn = document.getElementById('addCategoryBtn');
    
    // Archiving settings
    const enableAutoArchiveToggle = document.getElementById('enableAutoArchiveToggle');
    const autoArchiveDaysRange = document.getElementById('autoArchiveDaysRange');
    const autoArchiveDaysValue = document.getElementById('autoArchiveDaysValue');
    
    // Sync & Backup settings
    const enableSyncToggle = document.getElementById('enableSyncToggle');
    const exportDataBtn = document.getElementById('exportDataBtn');
    const importDataBtn = document.getElementById('importDataBtn');
    const importFileInput = document.getElementById('importFileInput');
    
    // Action buttons
    const resetBtn = document.getElementById('resetBtn');
    const saveBtn = document.getElementById('saveBtn');
    
    // Toast notification
    const toast = document.getElementById('toast');
    
    // State variables
    let settings = {};
    let categories = [];
    let apiKeyVisible = false;
  
    // Initialize settings page
    initSettings();
  
    // Set up event listeners
    closeBtn.addEventListener('click', () => window.close());
    
    // Reminder settings listeners
    enableRemindersToggle.addEventListener('change', updateReminderSettings);
    reminderIntervalRange.addEventListener('input', updateReminderIntervalValue);
    
    // Categorization settings listeners
    enableAutoCategorizationToggle.addEventListener('change', updateCategorizationSettings);
    apiKeyInput.addEventListener('input', updateApiKey);
    apiKeyVisibilityToggle.addEventListener('click', toggleApiKeyVisibility);
    addCategoryBtn.addEventListener('click', addCategory);
    addCategoryInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') addCategory();
    });
    
    // Archiving settings listeners
    enableAutoArchiveToggle.addEventListener('change', updateArchivingSettings);
    autoArchiveDaysRange.addEventListener('input', updateArchiveDaysValue);
    
    // Sync & Backup settings listeners
    enableSyncToggle.addEventListener('change', updateSyncSettings);
    exportDataBtn.addEventListener('click', exportData);
    importDataBtn.addEventListener('click', () => importFileInput.click());
    importFileInput.addEventListener('change', importData);
    
    // Action buttons listeners
    resetBtn.addEventListener('click', resetToDefaults);
    saveBtn.addEventListener('click', saveSettings);
  
    // Function to initialize settings page
    function initSettings() {
      // Load settings from storage
      chrome.storage.local.get(['settings', 'archivedTabs'], (result) => {
        settings = result.settings || {};
        
        // Load reminder settings
        enableRemindersToggle.checked = settings.enableReminders !== false;
        reminderIntervalRange.value = settings.reminderInterval || 60;
        updateReminderIntervalValue();
        
        // Load categorization settings
        enableAutoCategorizationToggle.checked = settings.enableAutoCategorization !== false;
        apiKeyInput.value = settings.apiKey || '';
        categories = settings.categories || ['Work', 'Shopping', 'Research', 'Entertainment', 'Social Media', 'News', 'Read Later', 'Other'];
        renderCategories();
        
        // Load archiving settings
        enableAutoArchiveToggle.checked = settings.enableAutoArchive !== false;
        autoArchiveDaysRange.value = settings.autoArchiveDays || 7;
        updateArchiveDaysValue();
        
        // Load sync settings
        enableSyncToggle.checked = settings.enableSync || false;
      });
    }
  
    // Function to update reminder settings
    function updateReminderSettings() {
      settings.enableReminders = enableRemindersToggle.checked;
    }
  
    // Function to update reminder interval value display
    function updateReminderIntervalValue() {
      const value = reminderIntervalRange.value;
      reminderIntervalValue.textContent = `${value} min`;
      settings.reminderInterval = parseInt(value);
    }
  
    // Function to update categorization settings
    function updateCategorizationSettings() {
      settings.enableAutoCategorization = enableAutoCategorizationToggle.checked;
    }
  
    // Function to update API key
    function updateApiKey() {
      settings.apiKey = apiKeyInput.value;
    }
  
    // Function to toggle API key visibility
    function toggleApiKeyVisibility() {
      apiKeyVisible = !apiKeyVisible;
      apiKeyInput.type = apiKeyVisible ? 'text' : 'password';
      apiKeyVisibilityToggle.innerHTML = apiKeyVisible ? 
        '<i class="material-icons">visibility_off</i>' : 
        '<i class="material-icons">visibility</i>';
    }
  
    // Function to render categories
    function renderCategories() {
      categoriesContainer.innerHTML = '';
      
      categories.forEach((category, index) => {
        const categoryChip = document.createElement('div');
        categoryChip.className = 'category-chip';
        
        const categoryName = document.createTextNode(category);
        
        const deleteIcon = document.createElement('i');
        deleteIcon.className = 'material-icons';
        deleteIcon.textContent = 'close';
        deleteIcon.addEventListener('click', () => removeCategory(index));
        
        categoryChip.appendChild(categoryName);
        categoryChip.appendChild(deleteIcon);
        categoriesContainer.appendChild(categoryChip);
      });
    }
  
    // Function to add a new category
    function addCategory() {
      const newCategory = addCategoryInput.value.trim();
      
      if (newCategory && !categories.includes(newCategory)) {
        categories.push(newCategory);
        settings.categories = categories;
        renderCategories();
        addCategoryInput.value = '';
        showToast('Category added successfully!');
      } else if (categories.includes(newCategory)) {
        showToast('Category already exists!');
      }
    }
  
    // Function to remove a category
    function removeCategory(index) {
      if (categories.length > 1) {
        const removedCategory = categories[index];
        categories.splice(index, 1);
        settings.categories = categories;
        renderCategories();
        showToast(`Category "${removedCategory}" removed!`);
      } else {
        showToast('You must have at least one category!');
      }
    }
  
    // Function to update archiving settings
    function updateArchivingSettings() {
      settings.enableAutoArchive = enableAutoArchiveToggle.checked;
    }
  
    // Function to update archive days value display
    function updateArchiveDaysValue() {
      const value = autoArchiveDaysRange.value;
      autoArchiveDaysValue.textContent = `${value} days`;
      settings.autoArchiveDays = parseInt(value);
    }
  
    // Function to update sync settings
    function updateSyncSettings() {
      settings.enableSync = enableSyncToggle.checked;
    }
  
    // Function to export data
    function exportData() {
      chrome.storage.local.get(['settings', 'archivedTabs', 'tabCategories'], (result) => {
        const exportData = {
          settings: result.settings,
          archivedTabs: result.archivedTabs,
          tabCategories: result.tabCategories,
          exportDate: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `tabtidy-backup-${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        showToast('Data exported successfully!');
      });
    }
  
    // Function to import data
    function importData(event) {
      const file = event.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const importedData = JSON.parse(e.target.result);
          
          // Validate imported data
          if (!importedData.settings || !importedData.archivedTabs) {
            throw new Error('Invalid backup file');
          }
          
          // Import data
          chrome.storage.local.set({
            settings: importedData.settings,
            archivedTabs: importedData.archivedTabs,
            tabCategories: importedData.tabCategories || {}
          }, () => {
            showToast('Data imported successfully!');
            
            // Reload settings page
            setTimeout(() => {
              initSettings();
            }, 500);
          });
        } catch (error) {
          showToast('Error importing data. Please check the file format.');
          console.error('Import error:', error);
        }
      };
      reader.readAsText(file);
      
      // Reset file input
      event.target.value = '';
    }
  
    // Function to reset to default settings
    function resetToDefaults() {
      if (confirm('Are you sure you want to reset all settings to defaults? This will not delete your archived tabs.')) {
        // Get current archived tabs
        chrome.storage.local.get('archivedTabs', (result) => {
          const archivedTabs = result.archivedTabs || [];
          
          // Reset settings to defaults
          const defaultSettings = {
            reminderInterval: 60,
            autoArchiveDays: 7,
            enableReminders: true,
            enableAutoCategorization: true,
            enableAutoArchive: true,
            enableSync: false,
            apiKey: '',
            categories: ['Work', 'Shopping', 'Research', 'Entertainment', 'Social Media', 'News', 'Read Later', 'Other']
          };
          
          // Save default settings
          chrome.storage.local.set({
            settings: defaultSettings,
            archivedTabs: archivedTabs
          }, () => {
            showToast('Settings reset to defaults!');
            
            // Reload settings page
            setTimeout(() => {
              initSettings();
            }, 500);
          });
        });
      }
    }
  
    // Function to save settings
    function saveSettings() {
      // Update settings object with current values
      settings.enableReminders = enableRemindersToggle.checked;
      settings.reminderInterval = parseInt(reminderIntervalRange.value);
      settings.enableAutoCategorization = enableAutoCategorizationToggle.checked;
      settings.apiKey = apiKeyInput.value;
      settings.categories = categories;
      settings.enableAutoArchive = enableAutoArchiveToggle.checked;
      settings.autoArchiveDays = parseInt(autoArchiveDaysRange.value);
      settings.enableSync = enableSyncToggle.checked;
      
      // Save settings to storage
      chrome.storage.local.set({ settings: settings }, () => {
        showToast('Settings saved successfully!');
        
        // Send message to background script to update settings
        chrome.runtime.sendMessage({ 
          action: 'updateSettings', 
          settings: settings 
        }, (response) => {
          if (response && response.success) {
            console.log('Settings updated in background script');
          }
        });
      });
    }
  
    // Function to show toast notification
    function showToast(message) {
      toast.textContent = message;
      toast.classList.add('show');
      
      // Hide toast after 3 seconds
      setTimeout(() => {
        toast.classList.remove('show');
      }, 3000);
    }
  });
