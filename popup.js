// Demo version - Replace with your own API key and configuration
const FREE_DAILY_LIMIT = 8;      // Free tier visible cap
const RESET_HOUR_UTC = 0;        // Daily reset at 00:00 UTC

const params = new URLSearchParams(location.search);
const selectedText = params.get('q') || '';
const resultEl = document.getElementById('result');
const usageCounterEl = document.getElementById('usage-counter');

function updateUsageCounter(usage) {
  const remaining = FREE_DAILY_LIMIT - usage;
  let className = 'usage-green';
  let text = `${usage}/${FREE_DAILY_LIMIT} used`;
  
  if (remaining <= 2) {
    className = 'usage-red';
  } else if (remaining <= 5) {
    className = 'usage-yellow';
  }
  
  usageCounterEl.textContent = text;
  usageCounterEl.className = className;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (e) {
    clearTimeout(id);
    throw e;
  }
}

async function checkDailyLimit() {
  const today = new Date().toDateString();
  const storage = await chrome.storage.local.get(['dailyUsage', 'lastResetDate']);
  
  // Reset if it's a new day
  if (storage.lastResetDate !== today) {
    await chrome.storage.local.set({ dailyUsage: 0, lastResetDate: today });
    return { canUse: true, usage: 0 };
  }
  
  const usage = storage.dailyUsage || 0;
  return { canUse: usage < FREE_DAILY_LIMIT, usage };
}

async function incrementUsage() {
  const today = new Date().toDateString();
  const storage = await chrome.storage.local.get(['dailyUsage', 'lastResetDate']);
  
  if (storage.lastResetDate !== today) {
    await chrome.storage.local.set({ dailyUsage: 1, lastResetDate: today });
  } else {
    const newUsage = (storage.dailyUsage || 0) + 1;
    await chrome.storage.local.set({ dailyUsage: newUsage });
  }
}

// Demo function - Replace with your actual AI API call
async function getDemoExplanation(text) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Return a demo explanation
  return `This is a demo explanation for: "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}". In the full version, this would be replaced with actual AI-generated content using your API key.`;
}

async function run() {
  if (!selectedText) {
    resultEl.innerText = 'No text selected.';
    return;
  }

  // Check daily limit
  const { canUse, usage } = await checkDailyLimit();
  updateUsageCounter(usage);
  
  if (!canUse) {
    resultEl.innerHTML = `
      <p>Daily limit reached! This is a demo version.</p>
      <p>To use with real AI, add your API key to the source code.</p>
    `;
    return;
  }

  resultEl.innerText = 'Thinking...';

  try {
    // Demo version - replace with actual API call
    const explanation = await getDemoExplanation(selectedText);
    resultEl.innerText = explanation;
    
    await incrementUsage();
    // Update counter after successful usage
    const { usage } = await checkDailyLimit();
    updateUsageCounter(usage);
    
  } catch (e) {
    resultEl.innerText = 'Demo error. In the full version, this would handle API errors.';
  }
}

run();