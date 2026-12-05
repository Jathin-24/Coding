// popup.js
let profiles = [];
let activeProfileId = null;

const profileSelect = document.getElementById("profileSelect");
const fieldsContainer = document.getElementById("fieldsContainer");
const statusMsg = document.getElementById("statusMsg");

function uid() {
  return crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + Math.random();
}

function getActiveProfile() {
  return profiles.find((p) => p.id === activeProfileId);
}

async function init() {
  profiles = await StorageAPI.getProfiles();
  activeProfileId = await StorageAPI.getActiveProfileId();

  if (profiles.length === 0) {
    const defaultProfile = {
      id: uid(),
      name: "Personal",
      fields: [
        { key: "fullname", label: "Full Name", value: "" },
        { key: "email", label: "Email", value: "" },
        { key: "phone", label: "Phone", value: "" }
      ]
    };
    profiles.push(defaultProfile);
    activeProfileId = defaultProfile.id;
    await persist();
  }

  if (!activeProfileId || !getActiveProfile()) {
    activeProfileId = profiles[0].id;
    await StorageAPI.setActiveProfileId(activeProfileId);
  }

  renderProfileSelect();
  renderFields();
}

function renderProfileSelect() {
  profileSelect.innerHTML = "";
  profiles.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.name;
    if (p.id === activeProfileId) opt.selected = true;
    profileSelect.appendChild(opt);
  });
}

function renderFields() {
  fieldsContainer.innerHTML = "";
  const profile = getActiveProfile();
  if (!profile) return;

  profile.fields.forEach((field, idx) => {
    const row = document.createElement("div");
    row.className = "field-row";

    const label = document.createElement("span");
    label.className = "field-key";
    label.textContent = field.key;

    const input = document.createElement("input");
    input.value = field.value || "";
    input.placeholder = "value";
    input.addEventListener("input", async (e) => {
      field.value = e.target.value;
      await persist();
    });

    const removeBtn = document.createElement("button");
    removeBtn.className = "remove-field";
    removeBtn.textContent = "✕";
    removeBtn.addEventListener("click", async () => {
      profile.fields.splice(idx, 1);
      await persist();
      renderFields();
    });

    row.appendChild(label);
    row.appendChild(input);
    row.appendChild(removeBtn);
    fieldsContainer.appendChild(row);
  });
}

async function persist() {
  await StorageAPI.saveProfiles(profiles);
  await StorageAPI.setActiveProfileId(activeProfileId);
  chrome.runtime.sendMessage({ type: "PROFILES_UPDATED" });
}

profileSelect.addEventListener("change", async (e) => {
  activeProfileId = e.target.value;
  await StorageAPI.setActiveProfileId(activeProfileId);
  renderFields();
});

document.getElementById("addFieldBtn").addEventListener("click", async () => {
  const keyInput = document.getElementById("newFieldKey");
  const valueInput = document.getElementById("newFieldValue");
  const key = keyInput.value.trim();
  const value = valueInput.value.trim();
  if (!key) return;

  const profile = getActiveProfile();
  profile.fields.push({ key, label: key, value });
  keyInput.value = "";
  valueInput.value = "";
  await persist();
  renderFields();
});

document.getElementById("newProfileBtn").addEventListener("click", async () => {
  const name = prompt("Profile name (e.g. Work, College Applications):");
  if (!name) return;
  const newProfile = { id: uid(), name, fields: [] };
  profiles.push(newProfile);
  activeProfileId = newProfile.id;
  await persist();
  renderProfileSelect();
  renderFields();
});

document.getElementById("deleteProfileBtn").addEventListener("click", async () => {
  if (profiles.length <= 1) {
    statusMsg.textContent = "You need at least one profile.";
    return;
  }
  if (!confirm("Delete this profile?")) return;
  profiles = profiles.filter((p) => p.id !== activeProfileId);
  activeProfileId = profiles[0].id;
  await persist();
  renderProfileSelect();
  renderFields();
});

document.getElementById("fillBtn").addEventListener("click", async () => {
  const profile = getActiveProfile();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  statusMsg.textContent = "Filling...";

  // Collect FILL_RESULT broadcasts from every frame (the form may live
  // inside an iframe, e.g. embedded Google Forms), then report the total.
  let aggregate = { filledCount: 0, totalFields: 0, unmatchedCount: 0 };
  let gotAnyResult = false;

  const listener = (msg) => {
    if (msg.type !== "FILL_RESULT") return;
    gotAnyResult = true;
    aggregate.filledCount += msg.filledCount;
    aggregate.totalFields += msg.totalFields;
    aggregate.unmatchedCount += msg.unmatchedCount;
  };
  chrome.runtime.onMessage.addListener(listener);

  chrome.tabs.sendMessage(tab.id, { type: "FILL_FORM", profile }, () => {
    if (chrome.runtime.lastError) {
      // Ignore here — a missing frame response is expected when multiple
      // frames exist; we rely on the FILL_RESULT broadcasts instead.
    }
  });

  setTimeout(() => {
    chrome.runtime.onMessage.removeListener(listener);
    if (!gotAnyResult) {
      statusMsg.textContent = "Couldn't reach this page (try reloading it).";
      return;
    }
    let text = `Filled ${aggregate.filledCount} of ${aggregate.totalFields} fields.`;
    if (aggregate.unmatchedCount > 0) {
      text += ` Check the page — ${aggregate.unmatchedCount} need your input.`;
    }
    statusMsg.textContent = text;
  }, 700);
});

init();
