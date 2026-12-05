chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id || !tab.url || new URL(tab.url).origin !== 'https://tver.jp') return;

  try {
    await chrome.tabs.sendMessage(tab.id, { action: 'toggle' });
  } catch (error) {
    // Tabs opened before the extension was loaded need a refresh.
    console.debug('TVer Full Width: content script unavailable', error);
  }
});
