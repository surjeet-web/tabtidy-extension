// Dashboard JavaScript for TabTidy extension
// This file handles the functionality of the archived tabs dashboard

document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const closeBtn = document.getElementById('closeBtn');
    const searchInput = document.getElementById('searchInput');
    const filterContainer = document.getElementById('filterContainer');
    const totalArchivedElement = document.getElementById('totalArchived');
    const thisWeekElement = document.getElementById('thisWeek');
    const thisMonthElement = document.getElementById('thisMonth');
    const tabsContainer = document.getElementById('tabsContainer');
    const emptyState = document.getElementById('emptyState');
    const archiveNowBtn = document.getElementById('archiveNowBtn');
    const toast = document.getElementById('toast');
  
    // State variables
    let archivedTabs = [];
    let activeFilter = 'all';
    let searchTerm = '';
  
    // Initialize dashboard
    initDashboard();
  
    // Set up event listeners
    closeBtn.addEventListener('click', () => window.close());
    searchInput.addEventListener('input', handleSearch);
    archiveNowBtn.addEventListener('click', archiveOldTabs);
  
    // Set up filter chips
    const filterChips = filterContainer.querySelectorAll('.filter-chip');
    filterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        // Remove active class from all chips
        filterChips.forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked chip
        chip.classList.add('active');
        
        // Update active filter
        activeFilter = chip.dataset.category;
        
        // Filter tabs
        filterAndDisplayTabs();
      });
    });
  
    // Function to initialize dashboard
    function initDashboard() {
      // Load archived tabs from storage
      chrome.storage.local.get(['archivedTabs', 'settings'], (result) => {
        archivedTabs = result.archivedTabs || [];
        
        // Update stats
        updateStats();
        
        // Display tabs
        filterAndDisplayTabs();
      });
    }
  
    // Function to update statistics
    function updateStats() {
      // Total archived
      totalArchivedElement.textContent = archivedTabs.length;
      
      // Calculate time periods
      const now = Date.now();
      const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000);
      const oneMonthAgo = now - (30 * 24 * 60 * 60 * 1000);
      
      // Count tabs archived this week
      const thisWeekCount = archivedTabs.filter(tab => 
        tab.archivedAt >= oneWeekAgo
      ).length;
      thisWeekElement.textContent = thisWeekCount;
      
      // Count tabs archived this month
      const thisMonthCount = archivedTabs.filter(tab => 
        tab.archivedAt >= oneMonthAgo
      ).length;
      thisMonthElement.textContent = thisMonthCount;
    }
  
    // Function to filter and display tabs
    function filterAndDisplayTabs() {
      // Filter tabs based on active filter and search term
      let filteredTabs = archivedTabs;
      
      // Apply category filter
      if (activeFilter !== 'all') {
        filteredTabs = filteredTabs.filter(tab => 
          tab.category === activeFilter
        );
      }
      
      // Apply search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        filteredTabs = filteredTabs.filter(tab => 
          tab.title.toLowerCase().includes(searchLower) ||
          tab.url.toLowerCase().includes(searchLower) ||
          tab.category.toLowerCase().includes(searchLower)
        );
      }
      
      // Sort tabs by archived date (newest first)
      filteredTabs.sort((a, b) => b.archivedAt - a.archivedAt);
      
      // Display tabs
      displayTabs(filteredTabs);
    }
  
    // Function to display tabs
    function displayTabs(tabs) {
      // Clear container
      tabsContainer.innerHTML = '';
      
      // Show empty state if no tabs
      if (tabs.length === 0) {
        tabsContainer.style.display = 'none';
        emptyState.style.display = 'block';
        return;
      }
      
      // Hide empty state
      tabsContainer.style.display = 'grid';
      emptyState.style.display = 'none';
      
      // Create tab cards
      tabs.forEach(tab => {
        const tabCard = createTabCard(tab);
        tabsContainer.appendChild(tabCard);
      });
    }
  
    // Function to create a tab card
    function createTabCard(tab) {
      const tabCard = document.createElement('div');
      tabCard.className = 'tab-card';
      
      // Format date
      const archivedDate = new Date(tab.archivedAt);
      const formattedDate = formatDate(archivedDate);
      
      // Create tab icon
      const tabIcon = document.createElement('img');
      tabIcon.className = 'tab-icon';
      tabIcon.src = tab.favIconUrl || 'icons/icon32.png';
      tabIcon.alt = 'Tab icon';
      
      // Create tab title
      const tabTitle = document.createElement('div');
      tabTitle.className = 'tab-title';
      tabTitle.textContent = tab.title || 'Untitled';
      tabTitle.title = tab.title || 'Untitled';
      
      // Create tab category
      const tabCategory = document.createElement('div');
      tabCategory.className = 'tab-category';
      tabCategory.textContent = tab.category;
      
      // Create tab URL
      const tabUrl = document.createElement('div');
      tabUrl.className = 'tab-url';
      tabUrl.textContent = tab.url;
      tabUrl.title = tab.url;
      
      // Create tab date
      const tabDate = document.createElement('div');
      tabDate.className = 'tab-date';
      tabDate.textContent = formattedDate;
      
      // Create actions container
      const tabActions = document.createElement('div');
      tabActions.className = 'tab-actions';
      
      // Create restore button
      const restoreBtn = document.createElement('button');
      restoreBtn.className = 'action-btn';
      restoreBtn.innerHTML = '<i class="material-icons">open_in_new</i>';
      restoreBtn.title = 'Restore tab';
      restoreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        restoreTab(tab);
      });
      
      // Create delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'action-btn delete';
      deleteBtn.innerHTML = '<i class="material-icons">delete</i>';
      deleteBtn.title = 'Delete from archive';
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTab(tab);
      });
      
      // Assemble tab card
      const tabHeader = document.createElement('div');
      tabHeader.className = 'tab-header';
      tabHeader.appendChild(tabIcon);
      tabHeader.appendChild(tabTitle);
      tabHeader.appendChild(tabCategory);
      
      const tabFooter = document.createElement('div');
      tabFooter.className = 'tab-footer';
      tabFooter.appendChild(tabDate);
      tabActions.appendChild(restoreBtn);
      tabActions.appendChild(deleteBtn);
      tabFooter.appendChild(tabActions);
      
      tabCard.appendChild(tabHeader);
      tabCard.appendChild(tabUrl);
      tabCard.appendChild(tabFooter);
      
      // Add click event to restore tab
      tabCard.addEventListener('click', () => restoreTab(tab));
      
      return tabCard;
    }
  
    // Function to format date
    function formatDate(date) {
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        return 'Today';
      } else if (diffDays === 1) {
        return 'Yesterday';
      } else if (diffDays < 7) {
        return `${diffDays} days ago`;
      } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
      } else if (diffDays < 365) {
        const months = Math.floor(diffDays / 30);
        return `${months} month${months > 1 ? 's' : ''} ago`;
      } else {
        const years = Math.floor(diffDays / 365);
        return `${years} year${years > 1 ? 's' : ''} ago`;
      }
    }
  
    // Function to restore a tab
    function restoreTab(tab) {
      // Send message to background script to restore tab
      chrome.runtime.sendMessage({ 
        action: 'restoreTab', 
        archivedTab: tab 
      }, (response) => {
        if (response && response.success) {
          // Remove tab from archived list
          archivedTabs = archivedTabs.filter(t => t.id !== tab.id);
          
          // Update storage
          chrome.storage.local.set({ archivedTabs: archivedTabs });
          
          // Update UI
          updateStats();
          filterAndDisplayTabs();
          
          // Show toast
          showToast('Tab restored successfully!');
        } else {
          showToast('Failed to restore tab. Please try again.');
        }
      });
    }
  
    // Function to delete a tab from archive
    function deleteTab(tab) {
      // Remove tab from archived list
      archivedTabs = archivedTabs.filter(t => t.id !== tab.id);
      
      // Update storage
      chrome.storage.local.set({ archivedTabs: archivedTabs });
      
      // Update UI
      updateStats();
      filterAndDisplayTabs();
      
      // Show toast
      showToast('Tab removed from archive.');
    }
  
    // Function to handle search
    function handleSearch() {
      searchTerm = searchInput.value.trim();
      filterAndDisplayTabs();
    }
  
    // Function to archive old tabs
    function archiveOldTabs() {
      // Close dashboard and open extension popup
      window.close();
      chrome.action.openPopup();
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