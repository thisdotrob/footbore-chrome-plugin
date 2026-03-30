// Background service worker for Footbore extension
// Fetches and caches Hacker News stories

let cachedStories = [];
let lastFetchTime = 0;
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes
const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';

// Fetch top stories from Hacker News
async function fetchHNTopStories() {
  try {
    // Get top story IDs
    const topStoriesResponse = await fetch(`${HN_API_BASE}/topstories.json`);
    const storyIds = await topStoriesResponse.json();

    // Fetch details for top 30 stories
    const storyPromises = storyIds.slice(0, 30).map(async (id) => {
      try {
        const response = await fetch(`${HN_API_BASE}/item/${id}.json`);
        return await response.json();
      } catch (error) {
        console.error(`Failed to fetch story ${id}:`, error);
        return null;
      }
    });

    const stories = await Promise.all(storyPromises);

    // Filter out null results and stories without titles
    return stories.filter(story => story && story.title);
  } catch (error) {
    console.error('Failed to fetch HN stories:', error);
    return [];
  }
}

// Get stories (from cache or fetch new)
async function getStories(forceRefresh = false) {
  const now = Date.now();

  if (!forceRefresh && cachedStories.length > 0 && (now - lastFetchTime) < CACHE_DURATION) {
    return cachedStories;
  }

  // Fetch new stories
  const stories = await fetchHNTopStories();

  if (stories.length > 0) {
    cachedStories = stories;
    lastFetchTime = now;

    // Store in chrome.storage for persistence
    chrome.storage.local.set({
      hnStories: stories,
      lastFetchTime: now
    });
  }

  return cachedStories;
}

// Initialize on install
chrome.runtime.onInstalled.addListener(async () => {
  console.log('Footbore extension installed');

  // Fetch initial stories
  await getStories(true);

  // Set default settings
  chrome.storage.local.set({
    isEnabled: true,
    stats: {
      elementsReplaced: 0,
      lastReplacement: null
    }
  });
});

// Load cached stories on startup
chrome.runtime.onStartup.addListener(async () => {
  const result = await chrome.storage.local.get(['hnStories', 'lastFetchTime']);

  if (result.hnStories && result.lastFetchTime) {
    cachedStories = result.hnStories;
    lastFetchTime = result.lastFetchTime;

    // Check if cache is stale
    const now = Date.now();
    if ((now - lastFetchTime) > CACHE_DURATION) {
      getStories(true); // Refresh in background
    }
  } else {
    await getStories(true);
  }
});

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fetchHNStories') {
    getStories().then(stories => {
      sendResponse({ stories });
    });
    return true; // Will respond asynchronously
  } else if (request.action === 'refreshStories') {
    getStories(true).then(stories => {
      // Broadcast to all tabs
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
          chrome.tabs.sendMessage(tab.id, {
            action: 'updateStories',
            stories: stories
          }).catch(() => {
            // Ignore errors for tabs without content script
          });
        });
      });
      sendResponse({ stories });
    });
    return true; // Will respond asynchronously
  } else if (request.action === 'getStats') {
    chrome.storage.local.get(['stats', 'isEnabled'], (result) => {
      sendResponse({
        stats: result.stats || { elementsReplaced: 0, lastReplacement: null },
        isEnabled: result.isEnabled !== false,
        storiesCount: cachedStories.length
      });
    });
    return true; // Will respond asynchronously
  } else if (request.action === 'toggleExtension') {
    const enabled = request.enabled;
    chrome.storage.local.set({ isEnabled: enabled });

    // Broadcast to all tabs
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach(tab => {
        chrome.tabs.sendMessage(tab.id, {
          action: 'toggleExtension',
          enabled: enabled
        }).catch(() => {
          // Ignore errors for tabs without content script
        });
      });
    });

    sendResponse({ success: true });
  } else if (request.action === 'resetStats') {
    chrome.storage.local.set({
      stats: {
        elementsReplaced: 0,
        lastReplacement: null
      }
    });
    sendResponse({ success: true });
  }
});

// Periodically refresh stories
chrome.alarms.create('refreshStories', { periodInMinutes: 30 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'refreshStories') {
    getStories(true);
  }
});