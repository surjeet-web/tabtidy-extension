// Popup JavaScript for TabTidy extension
// This file handles the UI interactions and functionality of the popup

document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const totalTabsElement = document.getElementById('totalTabs');
    const archivedTabsElement = document.getElementById('archivedTabs');
    const categoriesCountElement = document.getElementById('categoriesCount');
    const categoryListElement = document.getElementById('categoryList');
    const categorizeAllBtn = document.getElementById('categorizeAllBtn');
    const archiveOldBtn = document.getElementById('archiveOldBtn');
    const viewDashboardBtn = document.getElementById('viewDashboardBtn');
    const settingsBtn = document.getElementById('settingsBtn');
    const helpLink = document.getElementById('helpLink');
    const feedbackLink = document.getElementById('feedbackLink');
    const toast = document.getElementById('toast');
  
    // Load extension data when popup opens
    loadExtensionData();
  
    // Set up event listeners
    categorizeAllBtn.addEventListener('click', categorizeAllTabs);
    archiveOldBtn.addEventListener('click', archiveOldTabs);
    viewDashboardBtn.addEventListener('click', openDashboard);
    settingsBtn.addEventListener('click', openSettings);
    helpLink.addEventListener('click', openHelp);
    feedbackLink.addEventListener('click', openFeedback);
  
    // Function to load extension data
    function loadExtensionData() {
      // Show loading state
      categoryListElement.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
  
      // Get stats from background script
      chrome.runtime.sendMessage({ action: 'getStats' }, (response) => {
        if (response) {
          // Update stats
          totalTabsElement.textContent = response.totalTabs;
          archivedTabsElement.textContent = response.archivedTabsCount;
          categoriesCountElement.textContent = Object.keys(response.categoryCounts).length;
  
          // Update category list
          updateCategoryList(response.categoryCounts);
        }
      });
    }
  
    // Function to update category list
    function updateCategoryList(categoryCounts) {
      // Clear loading state
      categoryListElement.innerHTML = '';
  
      // If no categories, show message
      if (Object.keys(categoryCounts).length === 0) {
        categoryListElement.innerHTML = '<div class="category-item"><div class="category-name">No tabs categorized yet</div></div>';
        return;
      }
  
      // Sort categories by count (descending)
      const sortedCategories = Object.entries(categoryCounts)
        .sort((a, b) => b[1] - a[1]);
  
      // Create category items
      sortedCategories.forEach(([category, count]) => {
        const categoryItem = document.createElement('div');
        categoryItem.className = 'category-item';
        
        const categoryName = document.createElement('div');
        categoryName.className = 'category-name';
        categoryName.textContent = category;
        
        const categoryCount = document.createElement('div');
        categoryCount.className = 'category-count';
        categoryCount.textContent = count;
        
        categoryItem.appendChild(categoryName);
        categoryItem.appendChild(categoryCount);
        
        // Add click event to filter tabs by category
        categoryItem.addEventListener('click', () => filterTabsByCategory(category));
        
        categoryListElement.appendChild(categoryItem);
      });
    }
  
    // Function to categorize all tabs
    function categorizeAllTabs() {
      // Show loading state
      showToast('Categorizing tabs...');
      categorizeAllBtn.disabled = true;
      
      // Send message to background script
      chrome.runtime.sendMessage({ action: 'categorizeAllTabs' }, (response) => {
        if (response && response.success) {
          // Reload data after a short delay to allow categorization to complete
          setTimeout(() => {
            loadExtensionData();
            showToast('Tabs categorized successfully!');
            categorizeAllBtn.disabled = false;
          }, 1000);
        } else {
          showToast('Failed to categorize tabs. Please try again.');
          categorizeAllBtn.disabled = false;
        }
      });
    }
  
    // Function to archive old tabs
    function archiveOldTabs() {
      // Show loading state
      showToast('Archiving old tabs...');
      archiveOldBtn.disabled = true;
      
      // Get current tabs to archive
      chrome.tabs.query({}, (tabs) => {
        let archivedCount = 0;
        
        // Archive tabs older than 7 days
        const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
        
        tabs.forEach(tab => {
          if (tab.lastAccessed < sevenDaysAgo) {
            chrome.runtime.sendMessage({ 
              action: 'archiveTab', 
              tabId: tab.id 
            }, (response) => {
              if (response && response.success) {
                archivedCount++;
                
                // Reload data when all tabs are processed
                if (archivedCount === tabs.filter(t => t.lastAccessed < sevenDaysAgo).length) {
                  setTimeout(() => {
                    loadExtensionData();
                    showToast(`Archived ${archivedCount} old tabs!`);
                    archiveOldBtn.disabled = false;
                  }, 500);
                }
              }
            });
          }
        });
        
        // If no tabs to archive
        if (tabs.filter(t => t.lastAccessed < sevenDaysAgo).length === 0) {
          showToast('No old tabs to archive.');
          archiveOldBtn.disabled = false;
        }
      });
    }
  
    // Function to filter tabs by category
    function filterTabsByCategory(category) {
      // Get all tabs
      chrome.tabs.query({}, (tabs) => {
        // Get tab categories from storage
        chrome.storage.local.get('tabCategories', (result) => {
          const tabCategories = result.tabCategories || {};
          
          // Filter tabs by category
          const filteredTabs = tabs.filter(tab => 
            tabCategories[tab.id] === category
          );
          
          // If no tabs in category, show message
          if (filteredTabs.length === 0) {
            showToast(`No tabs found in ${category} category.`);
            return;
          }
          
          // Highlight tabs by creating a temporary tab group
          if (chrome.tabGroups) {
            // Create a new tab group for the filtered tabs
            const tabIds = filteredTabs.map(tab => tab.id);
            chrome.tabs.group({ tabIds }, (groupId) => {
              if (chrome.runtime.lastError) {
                console.error('Error creating tab group:', chrome.runtime.lastError);
                showToast('Error highlighting tabs. Please try again.');
              } else {
                // Update the tab group title
                chrome.tabGroups.update(groupId, { title: category });
                showToast(`Highlighted ${filteredTabs.length} ${category} tabs.`);
              }
            });
          } else {
            // Fallback for browsers without tabGroups API
            showToast(`Found ${filteredTabs.length} ${category} tabs.`);
          }
        });
      });
    }
  
    // Function to open dashboard
    function openDashboard() {
      chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
      window.close(); // Close popup
    }
  
    // Function to open settings
    function openSettings() {
      chrome.tabs.create({ url: chrome.runtime.getURL('options.html') });
      window.close(); // Close popup
    }
  
    // Function to open help
    function openHelp(e) {
      e.preventDefault();
      chrome.tabs.create({ url: 'https://tabtidy.app/help' });
      window.close(); // Close popup
    }
  
    // Function to open feedback
    function openFeedback(e) {
      e.preventDefault();
      chrome.tabs.create({ url: 'https://tabtidy.app/feedback' });
      window.close(); // Close popup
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