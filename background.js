// Create context menu
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "explainText",
    title: "Explain with AI",
    contexts: ["selection"]
  });
});

let popupWindowId = null;

// Handle click - get text and process
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "explainText" && tab.id) {
    chrome.tabs.sendMessage(tab.id, { action: "getSelectedText" }, (response) => {
      if (chrome.runtime.lastError) {
        console.warn("SendMessage error to content script:", chrome.runtime.lastError.message);
      } else if (response && response.text) {
        console.log('Received text:', response.text);
        openOrUpdatePopup(response.text);
      } else {
        console.log('No text received from content script');
      }
    });
  }
});

function openOrUpdatePopup(text) {
  const url = chrome.runtime.getURL('popup.html') + `?q=${encodeURIComponent(text)}`;
  
  if (popupWindowId) {
    // Try to update existing window
    chrome.windows.update(popupWindowId, { focused: true }, () => {
      if (chrome.runtime.lastError) {
        // Window doesn't exist anymore, create new one
        popupWindowId = null;
        createNewPopup(url);
      } else {
        // Update the URL of the existing window
        chrome.tabs.query({ windowId: popupWindowId }, (tabs) => {
          if (tabs.length > 0) {
            chrome.tabs.update(tabs[0].id, { url });
          }
        });
      }
    });
  } else {
    createNewPopup(url);
  }
}

function createNewPopup(url) {
  // Create popup window positioned in middle-right
  const popupWidth = 400;
  const popupHeight = 300;
  
  chrome.windows.create({
    url,
    type: 'popup',
    width: popupWidth,
    height: popupHeight,
    left: 1400,  // Even further right position
    top: 200,   // Middle vertical position
    focused: true
  }, (window) => {
    if (chrome.runtime.lastError) {
      console.error("Window creation error:", chrome.runtime.lastError.message);
    } else {
      popupWindowId = window.id;
    }
  });
}