chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['apiBase', 'accessToken'], (result) => {
    if (!result.apiBase) {
      chrome.storage.sync.set({
        apiBase: 'http://localhost:3303',
      });
    }
  });
});
