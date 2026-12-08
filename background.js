'use strict';
// Chrome's native side panel stays open while the user edits the page.
function configurePanel() {
  chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true}).catch(e=>console.error('Notion Cite side panel:',e.message));
}
chrome.runtime.onInstalled.addListener(configurePanel);
chrome.runtime.onStartup.addListener(configurePanel);
configurePanel();
