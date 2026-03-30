// Popup script for Footbore extension

document.addEventListener('DOMContentLoaded', async () => {
  const toggleSwitch = document.getElementById('toggleExtension');
  const statusBadge = document.getElementById('statusBadge');
  const replacedCount = document.getElementById('replacedCount');
  const storiesCount = document.getElementById('storiesCount');
  const lastReplacement = document.getElementById('lastReplacement');
  const refreshBtn = document.getElementById('refreshStories');
  const resetBtn = document.getElementById('resetStats');

  // Load current state
  async function loadState() {
    chrome.runtime.sendMessage({ action: 'getStats' }, (response) => {
      if (response) {
        // Update toggle
        toggleSwitch.checked = response.isEnabled;
        updateStatusBadge(response.isEnabled);

        // Update stats
        replacedCount.textContent = response.stats.elementsReplaced || 0;
        storiesCount.textContent = response.storiesCount || 0;

        // Format last replacement time
        if (response.stats.lastReplacement) {
          const date = new Date(response.stats.lastReplacement);
          const now = new Date();
          const diff = now - date;

          if (diff < 60000) {
            lastReplacement.textContent = 'Just now';
          } else if (diff < 3600000) {
            const minutes = Math.floor(diff / 60000);
            lastReplacement.textContent = `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
          } else if (diff < 86400000) {
            const hours = Math.floor(diff / 3600000);
            lastReplacement.textContent = `${hours} hour${hours > 1 ? 's' : ''} ago`;
          } else {
            const days = Math.floor(diff / 86400000);
            lastReplacement.textContent = `${days} day${days > 1 ? 's' : ''} ago`;
          }
        } else {
          lastReplacement.textContent = 'Never';
        }
      }
    });
  }

  // Update status badge
  function updateStatusBadge(isEnabled) {
    if (isEnabled) {
      statusBadge.textContent = 'Active';
      statusBadge.className = 'status-badge status-active';
    } else {
      statusBadge.textContent = 'Inactive';
      statusBadge.className = 'status-badge status-inactive';
    }
  }

  // Toggle extension
  toggleSwitch.addEventListener('change', () => {
    const enabled = toggleSwitch.checked;
    chrome.runtime.sendMessage({
      action: 'toggleExtension',
      enabled: enabled
    }, () => {
      updateStatusBadge(enabled);
    });
  });

  // Refresh stories
  refreshBtn.addEventListener('click', () => {
    refreshBtn.disabled = true;
    refreshBtn.textContent = 'Refreshing...';

    chrome.runtime.sendMessage({ action: 'refreshStories' }, (response) => {
      if (response && response.stories) {
        storiesCount.textContent = response.stories.length;
        refreshBtn.textContent = 'Refreshed!';
        setTimeout(() => {
          refreshBtn.textContent = 'Refresh Stories';
          refreshBtn.disabled = false;
        }, 2000);
      } else {
        refreshBtn.textContent = 'Failed';
        setTimeout(() => {
          refreshBtn.textContent = 'Refresh Stories';
          refreshBtn.disabled = false;
        }, 2000);
      }
    });
  });

  // Reset stats
  resetBtn.addEventListener('click', () => {
    if (confirm('Reset all statistics?')) {
      chrome.runtime.sendMessage({ action: 'resetStats' }, () => {
        replacedCount.textContent = '0';
        lastReplacement.textContent = 'Never';
        resetBtn.textContent = 'Reset!';
        setTimeout(() => {
          resetBtn.textContent = 'Reset Stats';
        }, 2000);
      });
    }
  });

  // Initial load
  loadState();

  // Refresh stats every 5 seconds while popup is open
  setInterval(loadState, 5000);
});