const MENU_ID = "translate-darija";

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: MENU_ID,
        title: "Translate to Darija",
        contexts: ["selection"]
    });
    chrome.sidePanel
        .setPanelBehavior({ openPanelOnActionClick: true })
        .catch(console.error);
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId !== MENU_ID || !info.selectionText) return;

    chrome.sidePanel.open({ windowId: tab.windowId });
    chrome.storage.local.set({
        pendingText: info.selectionText,
        pendingAt: Date.now()
    });
});