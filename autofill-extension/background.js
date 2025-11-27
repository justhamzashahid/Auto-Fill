chrome.runtime.onInstalled.addListener(() => {
  console.log('PTC Job Autofill Extension installed');
});

chrome.action.onClicked.addListener((tab) => {
  if (tab.url.includes('ptc.eightfold.ai/careers/apply')) {
    chrome.tabs.sendMessage(tab.id, { action: 'startAutofill' });
  }
});