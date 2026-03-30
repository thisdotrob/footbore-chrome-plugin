// Footbore Content Script - Detects and replaces football/soccer content

// Comprehensive list of football/soccer related keywords
const footballKeywords = [
  // General terms
  'football', 'soccer', 'footballer', 'futbol', 'futebol', 'calcio', 'fußball', 'fussball',

  // Leagues and competitions
  'premier league', 'champions league', 'europa league', 'la liga', 'bundesliga',
  'serie a', 'ligue 1', 'eredivisie', 'world cup', 'euro 2024', 'copa america',
  'uefa', 'fifa', 'epl', 'ucl', 'fa cup', 'carabao cup', 'copa del rey',

  // Famous clubs
  'manchester united', 'man utd', 'manchester city', 'man city', 'liverpool fc',
  'chelsea fc', 'arsenal fc', 'tottenham', 'spurs', 'real madrid', 'barcelona',
  'bayern munich', 'juventus', 'psg', 'paris saint-germain', 'inter milan',
  'ac milan', 'borussia dortmund', 'atletico madrid', 'newcastle united',

  // Famous players (current and recent)
  'messi', 'ronaldo', 'cristiano', 'mbappe', 'mbappé', 'haaland', 'salah',
  'benzema', 'neymar', 'lewandowski', 'de bruyne', 'modric', 'bellingham',
  'vinicius', 'kane', 'son heung-min', 'kylian', 'erling', 'bukayo saka',

  // Football specific terms
  'goalkeeper', 'striker', 'midfielder', 'defender', 'penalty', 'offside',
  'red card', 'yellow card', 'var', 'referee', 'tackle', 'header', 'free kick',
  'corner kick', 'goal scorer', 'hat-trick', 'clean sheet', 'transfer window',
  'transfer news', 'match day', 'kickoff', 'half-time', 'full-time', 'injury time',
  'added time', 'stoppage time', 'golden boot', 'ballon d\'or', 'champions trophy',

  // Managers
  'guardiola', 'klopp', 'arteta', 'ten hag', 'ancelotti', 'mourinho', 'pochettino',
  'tuchel', 'xavi', 'simeone', 'pep', 'jurgen', 'erik ten hag', 'unai emery'
];

// Storage for HN stories
let hnStories = [];
let replacementIndex = 0;
let isEnabled = true;

// Statistics tracking
let stats = {
  elementsReplaced: 0,
  lastReplacement: null
};

// Load settings and HN stories
chrome.storage.local.get(['isEnabled', 'hnStories', 'stats'], (result) => {
  isEnabled = result.isEnabled !== false; // Default to enabled
  hnStories = result.hnStories || [];
  stats = result.stats || { elementsReplaced: 0, lastReplacement: null };

  if (isEnabled) {
    // Request fresh HN stories if we don't have any
    if (hnStories.length === 0) {
      chrome.runtime.sendMessage({ action: 'fetchHNStories' }, (response) => {
        if (response && response.stories) {
          hnStories = response.stories;
          scanAndReplace();
        }
      });
    } else {
      scanAndReplace();
    }
  }
});

// Listen for enable/disable messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleExtension') {
    isEnabled = request.enabled;
    if (isEnabled) {
      scanAndReplace();
    } else {
      // Optionally restore original content
      location.reload();
    }
  } else if (request.action === 'updateStories') {
    hnStories = request.stories;
    if (isEnabled) {
      scanAndReplace();
    }
  }
});

// Check if text contains football-related content
function containsFootballContent(text) {
  if (!text) return false;
  const lowerText = text.toLowerCase();
  return footballKeywords.some(keyword => {
    // Use word boundaries for more accurate matching
    const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    return regex.test(lowerText);
  });
}

// Get next HN story for replacement
function getNextHNStory() {
  if (hnStories.length === 0) return null;
  const story = hnStories[replacementIndex % hnStories.length];
  replacementIndex++;
  return story;
}

// Create replacement content element
function createReplacementElement(story) {
  const container = document.createElement('div');
  container.className = 'footbore-replacement';
  container.innerHTML = `
    <div class="footbore-hn-story">
      <div class="footbore-badge">HN</div>
      <h3 class="footbore-title">
        <a href="${story.url || `https://news.ycombinator.com/item?id=${story.id}`}"
           target="_blank" rel="noopener">${story.title}</a>
      </h3>
      <div class="footbore-meta">
        <span>${story.points} points</span>
        <span>•</span>
        <span>by ${story.by}</span>
        <span>•</span>
        <a href="https://news.ycombinator.com/item?id=${story.id}"
           target="_blank" rel="noopener">${story.descendants || 0} comments</a>
      </div>
      <div class="footbore-notice">Football content replaced by Footbore</div>
    </div>
  `;
  return container;
}

// Replace element with HN content
function replaceElement(element) {
  const story = getNextHNStory();
  if (!story) return;

  const replacement = createReplacementElement(story);

  // Try to maintain similar dimensions if it's an image or video
  if (element.tagName === 'IMG' || element.tagName === 'VIDEO') {
    replacement.style.width = element.width + 'px';
    replacement.style.height = element.height + 'px';
  }

  element.parentNode.replaceChild(replacement, element);
  stats.elementsReplaced++;
  stats.lastReplacement = new Date().toISOString();

  // Update stats in storage
  chrome.storage.local.set({ stats });
}

// Scan and replace football content
function scanAndReplace() {
  if (!isEnabled || hnStories.length === 0) return;

  // Check article and section elements
  const articles = document.querySelectorAll('article, section, div[class*="article"], div[class*="story"], div[class*="post"], div[class*="card"]');
  articles.forEach(article => {
    const text = article.textContent || '';
    if (containsFootballContent(text)) {
      // Check if already replaced
      if (!article.classList.contains('footbore-replaced')) {
        replaceElement(article);
        article.classList.add('footbore-replaced');
      }
    }
  });

  // Check headlines
  const headlines = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  headlines.forEach(headline => {
    if (containsFootballContent(headline.textContent)) {
      const parent = headline.closest('article, section, div[class*="article"], div[class*="story"], div[class*="post"], a');
      if (parent && !parent.classList.contains('footbore-replaced')) {
        replaceElement(parent);
        parent.classList.add('footbore-replaced');
      }
    }
  });

  // Check images with alt text
  const images = document.querySelectorAll('img[alt], img[title]');
  images.forEach(img => {
    const altText = img.alt + ' ' + img.title;
    if (containsFootballContent(altText)) {
      if (!img.classList.contains('footbore-replaced')) {
        replaceElement(img);
      }
    }
  });

  // Check links
  const links = document.querySelectorAll('a');
  links.forEach(link => {
    const text = link.textContent + ' ' + link.href;
    if (containsFootballContent(text)) {
      // Only replace if it's a significant link (not just a word in a paragraph)
      const parent = link.closest('li, div[class*="item"], div[class*="story"]');
      if (parent && !parent.classList.contains('footbore-replaced')) {
        replaceElement(parent);
        parent.classList.add('footbore-replaced');
      }
    }
  });
}

// Use MutationObserver to watch for dynamically loaded content
const observer = new MutationObserver((mutations) => {
  if (!isEnabled) return;

  // Debounce to avoid too many replacements
  clearTimeout(observer.timeout);
  observer.timeout = setTimeout(() => {
    scanAndReplace();
  }, 500);
});

// Start observing when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  });
} else {
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Initial scan
setTimeout(scanAndReplace, 1000);