// content.js
// Injected into every page. Finds fillable fields (including Google Forms'
// custom widgets), matches them against the active profile, fills them,
// and prompts the user for anything it can't confidently match.

(function () {
  const MATCH_THRESHOLD = 0.55;

  // ---------- Visibility check ----------
  // Google Forms keeps a lot of hidden DOM around: other pages of a
  // multi-section form, "Other" text boxes hidden until selected,
  // animation duplicates, etc. We must skip anything not actually visible.
  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    if (el.closest('[aria-hidden="true"]')) return false;
    if (el.offsetParent === null && getComputedStyle(el).position !== "fixed") return false;
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    return true;
  }

  // ---------- Field discovery ----------

  function resolveLabelledBy(idsAttr) {
    if (!idsAttr) return "";
    const ids = idsAttr.split(/\s+/).filter(Boolean);
    const texts = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean)
      .map((el) => el.innerText.trim())
      .filter(Boolean);
    return texts.join(" ");
  }

  function getLabelForInput(input) {
    if (input.id) {
      const lbl = document.querySelector(`label[for="${CSS.escape(input.id)}"]`);
      if (lbl && lbl.innerText.trim()) return lbl.innerText;
    }
    const parentLabel = input.closest("label");
    if (parentLabel && parentLabel.innerText.trim()) return parentLabel.innerText;
    if (input.getAttribute("aria-label")) return input.getAttribute("aria-label");

    const ownLabelledBy = resolveLabelledBy(input.getAttribute("aria-labelledby"));
    if (ownLabelledBy) return ownLabelledBy;

    // Google Forms / custom widgets: the question container usually carries
    // aria-labelledby or aria-label pointing at the title text, not the input.
    const listItem = input.closest('[role="listitem"]');
    if (listItem) {
      if (listItem.getAttribute("aria-label")) return listItem.getAttribute("aria-label");
      const containerLabelledBy = resolveLabelledBy(listItem.getAttribute("aria-labelledby"));
      if (containerLabelledBy) return containerLabelledBy;

      const heading = listItem.querySelector('[role="heading"]');
      if (heading && heading.innerText.trim()) return heading.innerText.trim();

      // Last resort: strip out interactive/hidden bits and take the first
      // remaining line of visible text as the question title.
      const clone = listItem.cloneNode(true);
      clone.querySelectorAll("input, textarea, select, [role='radio'], [role='checkbox'], [role='listbox'], [aria-hidden='true']").forEach((n) => n.remove());
      const lines = clone.innerText.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.length) return lines[0];
    }
    return "";
  }

  function getStandardFields() {
    const nodes = document.querySelectorAll("input, select, textarea");
    const fields = [];
    nodes.forEach((el) => {
      const type = (el.type || "").toLowerCase();
      if (["hidden", "submit", "button", "image", "file", "reset"].includes(type)) return;
      if (el.disabled || el.readOnly) return;
      if (type === "radio" || type === "checkbox") return; // handled separately below
      if (!isVisible(el)) return;

      const descriptors = [
        getLabelForInput(el),
        el.placeholder,
        el.name,
        el.id,
        el.getAttribute("aria-label")
      ].filter(Boolean);

      fields.push({ kind: "value", el, descriptors, type, tag: el.tagName.toLowerCase(), isEmpty: !el.value });
    });
    return fields;
  }

  // Handles both native radio/checkbox groups AND Google Forms' custom
  // div[role="radio"]/div[role="checkbox"] widgets (which have no real value).
  function getChoiceFields() {
    const groups = new Map();
    const nativeInputs = document.querySelectorAll('input[type="radio"], input[type="checkbox"]');
    nativeInputs.forEach((el) => {
      if (el.disabled) return;
      if (!isVisible(el)) return;
      const container = el.closest('[role="listitem"]') || el.closest("fieldset") || el.form;
      if (!container) return; // don't guess with a too-broad fallback
      if (!groups.has(container)) {
        groups.set(container, {
          kind: "choice",
          descriptors: [getLabelForInput(el) || (el.name ? el.name : "")].filter(Boolean),
          type: el.type,
          options: [],
          isEmpty: true
        });
      }
      const g = groups.get(container);
      const optText = getLabelForInput(el) || el.value || "";
      g.options.push({ el, text: optText });
      if (el.checked) g.isEmpty = false;
    });

    const customWidgets = document.querySelectorAll('[role="radio"], [role="checkbox"]');
    customWidgets.forEach((el) => {
      if (!isVisible(el)) return;
      const container = el.closest('[role="listitem"]');
      if (!container) return; // skip widgets outside a real question block (Google chrome/UI, hidden templates, etc.)
      if (!groups.has(container)) {
        groups.set(container, {
          kind: "choice",
          descriptors: [getLabelForInput(el)].filter(Boolean),
          type: el.getAttribute("role"),
          options: [],
          isEmpty: true
        });
      }
      const g = groups.get(container);
      const optText = el.getAttribute("aria-label") || el.innerText || "";
      g.options.push({ el, text: optText, custom: true });
      if (el.getAttribute("aria-checked") === "true") g.isEmpty = false;
    });

    return Array.from(groups.values()).filter((g) => g.options.length > 0);
  }

  function getFormFields() {
    return [...getStandardFields(), ...getChoiceFields()];
  }

  // ---------- Filling ----------

  function setNativeValue(el, value) {
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
    if (descriptor && descriptor.set) descriptor.set.call(el, value);
    else el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function fillSelect(el, value) {
    const options = Array.from(el.options);
    const match = options.find(
      (o) => o.value.toLowerCase() === String(value).toLowerCase() || o.text.toLowerCase() === String(value).toLowerCase()
    );
    if (match) {
      el.value = match.value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    return false;
  }

  function flashEl(el) {
    if (!el || !el.style) return;
    const original = el.style.outline;
    el.style.outline = "2px solid #22c55e";
    setTimeout(() => (el.style.outline = original), 900);
  }

  function fillChoiceField(field, value) {
    let best = null, bestScore = 0;
    for (const opt of field.options) {
      const score = similarity(opt.text, value);
      if (score > bestScore) { bestScore = score; best = opt; }
    }
    if (best && bestScore >= 0.5) {
      if (best.custom) {
        best.el.click();
        flashEl(best.el);
      } else {
        best.el.checked = true;
        best.el.dispatchEvent(new Event("change", { bubbles: true }));
        flashEl(best.el);
      }
      return true;
    }
    return false;
  }

  function fillValueField(field, value) {
    if (field.tag === "select") { fillSelect(field.el, value); flashEl(field.el); return; }
    setNativeValue(field.el, value);
    flashEl(field.el);
  }

  // ---------- Main fill + unmatched detection ----------

  function fillFormWithProfile(profile) {
    console.log("[QuickFill] --- diagnostic ---");
    console.log("[QuickFill] frame URL:", location.href, "| is top frame:", window.top === window.self);
    console.log("[QuickFill] raw input/select/textarea count:", document.querySelectorAll("input, select, textarea").length);
    console.log("[QuickFill] raw role=radio/checkbox count:", document.querySelectorAll('[role="radio"], [role="checkbox"]').length);
    console.log("[QuickFill] raw role=listitem count:", document.querySelectorAll('[role="listitem"]').length);
    console.log("[QuickFill] iframe count on page:", document.querySelectorAll("iframe").length);
    console.log("[QuickFill] document.readyState:", document.readyState);

    const fields = getFormFields();
    console.log("[QuickFill] Detected fields (after filtering):", fields.map((f) => ({ kind: f.kind, descriptors: f.descriptors })));
    const used = new Set();
    let filledCount = 0;

    for (const pf of profile.fields) {
      if (!pf.value) continue;
      let best = null, bestScore = 0;
      for (const f of fields) {
        if (used.has(f)) continue;
        const score = scoreMatch(pf, f.descriptors);
        if (score > bestScore) { bestScore = score; best = f; }
      }
      if (best && bestScore >= MATCH_THRESHOLD) {
        if (best.kind === "choice") fillChoiceField(best, pf.value);
        else fillValueField(best, pf.value);
        used.add(best);
        filledCount++;
      }
    }

    const leftover = fields.filter((f) => !used.has(f) && f.isEmpty && f.descriptors.length > 0);
    const unmatched = leftover.map((f) => {
      const loose = findBestProfileFieldMatch(f.descriptors, profile.fields, 0.45);
      return {
        field: f,
        guessedLabel: f.descriptors[0] || "Unlabeled field",
        suggestedKey: loose ? loose.field.key : null
      };
    });

    if (unmatched.length > 0) showUnmatchedPanel(unmatched, profile);

    const result = { filledCount, totalFields: fields.length, unmatchedCount: unmatched.length };
    // Broadcast (rather than rely on sendResponse) because when the form
    // lives inside an iframe, multiple frames run this script and only
    // one sendResponse can win the callback race — broadcasting lets the
    // popup collect results from every frame that actually had fields.
    if (fields.length > 0) {
      chrome.runtime.sendMessage({ type: "FILL_RESULT", ...result }).catch(() => {});
    }
    return result;
  }

  // ---------- Unmatched-field panel (shadow DOM, self-contained) ----------

  function showUnmatchedPanel(unmatched, profile) {
    const existing = document.getElementById("__quickfill_panel_host__");
    if (existing) existing.remove();

    const host = document.createElement("div");
    host.id = "__quickfill_panel_host__";
    host.style.all = "initial";
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: "open" });

    const isSingle = unmatched.length === 1;

    const style = document.createElement("style");
    style.textContent = `
      .panel {
        position: fixed;
        ${isSingle ? "" : "bottom: 16px; right: 16px; width: 300px; max-height: 60vh; overflow-y: auto;"}
        z-index: 2147483647;
        background: #0f172a;
        color: #e2e8f0;
        border: 1px solid #334155;
        border-radius: 10px;
        padding: 12px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-size: 13px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.4);
      }
      .panel h3 { margin: 0 0 8px; font-size: 13px; color: #4ade80; }
      .row { margin-bottom: 8px; }
      .row label { display:block; font-size: 11px; color: #94a3b8; margin-bottom: 3px; }
      .row input {
        width: 100%; box-sizing: border-box;
        background: #1e293b; border: 1px solid #334155; color: #e2e8f0;
        border-radius: 6px; padding: 6px 8px; font-size: 12px;
      }
      .actions { display:flex; gap: 6px; margin-top: 8px; }
      button { cursor: pointer; border: none; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 600; }
      .save { background: #22c55e; color: #052e16; flex: 1; }
      .skip { background: #334155; color: #e2e8f0; }
    `;
    shadow.appendChild(style);

    const panel = document.createElement("div");
    panel.className = "panel";

    if (isSingle) {
      const anchorEl = unmatched[0].field.el || unmatched[0].field.options[0].el;
      const rect = anchorEl.getBoundingClientRect();
      panel.style.top = `${rect.bottom + window.scrollY + 6}px`;
      panel.style.left = `${rect.left + window.scrollX}px`;
      panel.style.width = "260px";
    }

    const heading = document.createElement("h3");
    heading.textContent = isSingle ? "QuickFill: fill this field?" : `QuickFill: ${unmatched.length} fields need values`;
    panel.appendChild(heading);

    unmatched.forEach((u, idx) => {
      const row = document.createElement("div");
      row.className = "row";
      const label = document.createElement("label");
      label.textContent = u.suggestedKey ? `${u.guessedLabel} (saved as "${u.suggestedKey}")` : u.guessedLabel;
      const input = document.createElement("input");
      input.placeholder = "value";
      input.dataset.idx = idx;
      row.appendChild(label);
      row.appendChild(input);
      panel.appendChild(row);
    });

    const actions = document.createElement("div");
    actions.className = "actions";
    const saveBtn = document.createElement("button");
    saveBtn.className = "save";
    saveBtn.textContent = isSingle ? "Fill & Save" : "Fill & Save All";
    const skipBtn = document.createElement("button");
    skipBtn.className = "skip";
    skipBtn.textContent = "Dismiss";
    actions.appendChild(saveBtn);
    actions.appendChild(skipBtn);
    panel.appendChild(actions);
    shadow.appendChild(panel);

    skipBtn.addEventListener("click", () => host.remove());

    saveBtn.addEventListener("click", async () => {
      const inputs = shadow.querySelectorAll("input");
      const existingKeys = profile.fields.map((f) => f.key);

      for (const inputEl of inputs) {
        const value = inputEl.value.trim();
        if (!value) continue;
        const idx = Number(inputEl.dataset.idx);
        const u = unmatched[idx];

        if (u.field.kind === "choice") fillChoiceField(u.field, value);
        else fillValueField(u.field, value);

        if (u.suggestedKey) {
          const existingField = profile.fields.find((f) => f.key === u.suggestedKey);
          if (existingField) existingField.value = value;
        } else {
          const key = slugify(u.guessedLabel, existingKeys);
          existingKeys.push(key);
          profile.fields.push({ key, label: u.guessedLabel, value });
        }
      }

      await saveUpdatedProfile(profile);
      host.remove();
    });
  }

  async function saveUpdatedProfile(profile) {
    const data = await chrome.storage.local.get(["profiles"]);
    const profiles = data.profiles || [];
    const idx = profiles.findIndex((p) => p.id === profile.id);
    if (idx >= 0) profiles[idx] = profile;
    await chrome.storage.local.set({ profiles });
    chrome.runtime.sendMessage({ type: "PROFILES_UPDATED" });
  }

  // ---------- Message listener ----------

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "FILL_FORM") {
      const result = fillFormWithProfile(msg.profile);
      sendResponse(result);
    }
    return true;
  });
})();
