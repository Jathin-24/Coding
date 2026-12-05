// storage.js
// Thin wrapper around chrome.storage.local so every context
// (popup, background, content script) talks to storage the same way.

const StorageAPI = {
  async getProfiles() {
    const data = await chrome.storage.local.get(["profiles"]);
    return data.profiles || [];
  },

  async saveProfiles(profiles) {
    await chrome.storage.local.set({ profiles });
  },

  async getActiveProfileId() {
    const data = await chrome.storage.local.get(["activeProfileId"]);
    return data.activeProfileId || null;
  },

  async setActiveProfileId(id) {
    await chrome.storage.local.set({ activeProfileId: id });
  },

  // Per-site learned mappings: { "example.com": { "field_key_in_profile": "css_selector_or_signature" } }
  async getSiteMappings(domain) {
    const data = await chrome.storage.local.get(["siteMappings"]);
    const all = data.siteMappings || {};
    return all[domain] || {};
  },

  async saveSiteMapping(domain, mapping) {
    const data = await chrome.storage.local.get(["siteMappings"]);
    const all = data.siteMappings || {};
    all[domain] = { ...(all[domain] || {}), ...mapping };
    await chrome.storage.local.set({ siteMappings: all });
  }
};

// Export for use in content script (which can't use ES modules easily without bundler)
if (typeof module !== "undefined") {
  module.exports = StorageAPI;
}
