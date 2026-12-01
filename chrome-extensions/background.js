const MENU_ID = "translate-darija";

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: MENU_ID,
        title: "Translate to Darija",
        contexts: ["selection"]
    });

    // Clicking the toolbar icon opens the side panel
    chrome.sidePanel
        .setPanelBehavior({ openPanelOnActionClick: true })
        .catch(console.error);
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId !== MENU_ID || !info.selectionText) return;

    // Must be called directly inside the click handler (user gesture)
    chrome.sidePanel.open({ windowId: tab.windowId });

    // The side panel reads this value (on load, and when it changes)
    chrome.storage.local.set({
        pendingText: info.selectionText,
        pendingAt: Date.now()
    });
});