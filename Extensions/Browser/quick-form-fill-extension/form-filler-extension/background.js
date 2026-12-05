// background.js (MV3 service worker)
// Sets up right-click "Fill with [Profile]" quick actions and relays
// fill requests to the content script of the active tab.

importScripts("storage.js");

chrome.runtime.onInstalled.addListener(() => {
  rebuildContextMenu();
});

async function rebuildContextMenu() {
  chrome.contextMenus.removeAll(async () => {
    const profiles = await StorageAPI.getProfiles();
    if (profiles.length === 0) return;

    chrome.contextMenus.create({
      id: "quickfill-root",
      title: "QuickFill this form",
      contexts: ["editable", "page"]
    });

    profiles.forEach((profile) => {
      chrome.contextMenus.create({
        id: `quickfill-profile-${profile.id}`,
        parentId: "quickfill-root",
        title: `Fill with ${profile.name}`,
        contexts: ["editable", "page"]
      });
    });
  });
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.menuItemId.startsWith("quickfill-profile-")) return;
  const profileId = info.menuItemId.replace("quickfill-profile-", "");
  const profiles = await StorageAPI.getProfiles();
  const profile = profiles.find((p) => p.id === profileId);
  if (!profile || !tab?.id) return;

  chrome.tabs.sendMessage(tab.id, { type: "FILL_FORM", profile });
});

// Rebuild the menu whenever profiles change (popup calls this via message)
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "PROFILES_UPDATED") {
    rebuildContextMenu();
  }
});
