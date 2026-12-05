// background.js (MV3 service worker)

async function ensureDynamicRules() {
  // A small set of additional dynamic rules for evolving patterns
  const dynamicRules = [
    {
      id: 2001,
      priority: 2,
      action: { type: "block" },
      condition: {
        urlFilter: "youtube.com/ptracking",
        resourceTypes: ["xmlhttprequest", "image"]
      }
    },
    {
      id: 2002,
      priority: 2,
      action: { type: "block" },
      condition: {
        urlFilter: "youtube.com/pagead",
        resourceTypes: ["xmlhttprequest", "script", "image"]
      }
    },
    {
      id: 2003,
      priority: 2,
      action: { type: "block" },
      condition: {
        urlFilter: "googlevideo.com/videoplayback*ctier=AD",
        resourceTypes: ["media"]
      }
    }
  ];

  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const existingIds = new Set(existing.map(r => r.id));

  const toAdd = dynamicRules.filter(r => !existingIds.has(r.id));
  const toRemove = [...existingIds].filter(id => id >= 2000 && id < 3000);

  if (toAdd.length || toRemove.length) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      addRules: toAdd,
      removeRuleIds: toRemove
    });
  }
}

// Install/activate lifecycle
chrome.runtime.onInstalled.addListener(() => {
  ensureDynamicRules();
});
chrome.runtime.onStartup?.addListener(() => {
  ensureDynamicRules();
});