(() => {
  "use strict";

  const MAX_BASELINE_ELEMENTS = 1000;

  function cleanText(value, limit = 180) {
    return String(value || "").replace(/\s+/g, " ").trim().slice(0, limit);
  }

  function hashText(value) {
    let hash = 2166136261;
    const text = String(value);
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function isHostElement(element, host) {
    return Boolean(host && host.contains && host.contains(element));
  }

  function isVisible(element, host, documentRef) {
    if (!element || isHostElement(element, host) || !element.isConnected) return false;
    if (element.closest) {
      if (element.closest("[hidden], [inert], [aria-hidden='true']")) return false;
      if (element.closest("#uniassist-host")) return false;
    }
    if (typeof element.disabled === "boolean" && element.disabled === true) {
      // Disabled elements remain visible and are represented as disabled.
    }
    const style = element.ownerDocument?.defaultView
      ? element.ownerDocument.defaultView.getComputedStyle(element)
      : (typeof getComputedStyle === "function" ? getComputedStyle(element) : null);
    if (!style) return false;
    if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
    const rect = typeof element.getBoundingClientRect === "function"
      ? element.getBoundingClientRect()
      : { width: 1, height: 1 };
    return Number(rect.width) > 0 && Number(rect.height) > 0;
  }

  function isSensitiveField(element) {
    const tag = element.tagName?.toLowerCase();
    if (tag !== "input" && tag !== "textarea") return false;

    const type = (element.getAttribute("type") || element.type || "text").toLowerCase();
    if (new Set(["password", "email", "tel", "number", "date", "datetime-local", "month", "week", "time", "file", "hidden", "color"]).has(type)) {
      return true;
    }

    const autocomplete = (element.getAttribute("autocomplete") || "").toLowerCase();
    if (autocomplete && (
      autocomplete.startsWith("cc-") ||
      /payment|billing|shipping|address|postal|bday|tel|email|phone|name/.test(autocomplete)
    )) return true;

    const identifier = [
      element.id,
      element.name,
      element.getAttribute("aria-label"),
      element.getAttribute("placeholder")
    ].join(" ").toLowerCase();

    return /password|passcode|otp|pin|card|cvv|cvc|iban|payment|billing|credit|debit|ssn|social security|phone|mobile|email|dob|birth|account number|routing number/.test(identifier);
  }

  function accessibleName(element, documentRef) {
    let result = "";
    const labelledBy = cleanText(element.getAttribute("aria-labelledby"), 200);
    if (labelledBy) {
      result = labelledBy.split(/\s+/).map(id => {
        const node = documentRef.getElementById(id);
        return cleanText(node?.innerText || node?.textContent, 180);
      }).filter(Boolean).join(" ");
    }
    if (result) return result;

    if (typeof element.labels !== "undefined" && element.labels?.[0]) {
      result = cleanText(element.labels[0].innerText || element.labels[0].textContent, 180);
    }
    if (result) return result;

    result =
      element.getAttribute("aria-label") ||
      element.getAttribute("title") ||
      element.getAttribute("placeholder") ||
      element.getAttribute("alt") ||
      element.innerText ||
      element.textContent ||
      "";
    return cleanText(result) || element.tagName?.toLowerCase() || "element";
  }

  function roleOf(element) {
    const explicit = element.getAttribute("role");
    if (explicit) return explicit.toLowerCase();
    const tag = element.tagName.toLowerCase();
    if (tag === "a") return "link";
    if (tag === "button") return "button";
    if (tag === "textarea") return "textbox";
    if (tag === "select") return "combobox";
    if (tag === "form") return "form";
    if (tag === "dialog") return "dialog";
    if (tag === "nav") return "navigation";
    if (tag === "summary") return "button";
    if (tag === "img") return "image";
    if (tag === "input") {
      const type = (element.getAttribute("type") || "text").toLowerCase();
      if (type === "checkbox") return "checkbox";
      if (type === "radio") return "radio";
      if (type === "submit" || type === "button" || type === "reset") return "button";
      if (type === "search") return "searchbox";
      return "textbox";
    }
    return tag;
  }

  function categoryOf(element, role) {
    const tag = element.tagName.toLowerCase();
    if (tag === "summary" || element.hasAttribute("aria-expanded")) return "Expandable";
    if (tag === "a" || role === "link") return "Links";
    if (tag === "button" || role === "button") return "Buttons";
    if (role === "checkbox") return "Checkboxes";
    if (role === "radio") return "Radio";
    if (role === "switch") return "Switches";
    if (role === "tab") return "Tabs";
    if (role === "menuitem") return "Menu Items";
    if (tag === "select" || role === "combobox") return "Selects";
    if (tag === "textarea" || role === "textbox" || role === "searchbox") return "Inputs";
    if (tag === "input") return "Inputs";
    if (tag === "form") return "Forms";
    if (tag === "dialog") return "Dialogs";
    if (tag === "nav") return "Menus";
    if (tag === "img") return "Images";
    return "Interactive";
  }

  function associationLabel(element, documentRef) {
    const form = element.closest?.("form");
    if (form) return cleanText(form.id || form.getAttribute("name") || form.getAttribute("aria-label") || "form", 100);

    const section = element.closest?.("section, main, article, [role='main'], [role='dialog'], [role='region'], dialog, nav");
    if (section) return cleanText(
      section.id ||
      section.getAttribute("aria-label") ||
      section.querySelector?.("h1,h2,h3")?.innerText ||
      section.tagName?.toLowerCase(),
      100
    );
    return "";
  }

  function stableDomContext(element) {
    if (!element.parentElement) return element.tagName?.toLowerCase() || "element";
    const parent = element.parentElement;
    const parentName = [
      parent.tagName?.toLowerCase() || "element",
      parent.id ? `#${parent.id}` : "",
      parent.getAttribute("role") ? `[role=${parent.getAttribute("role")}]` : "",
      parent.getAttribute("data-testid") ? `[data-testid=${parent.getAttribute("data-testid")}]` : ""
    ].join("");
    let index = 1;
    let sibling = element.previousElementSibling;
    while (sibling) {
      if (sibling.tagName === element.tagName) index += 1;
      sibling = sibling.previousElementSibling;
    }
    return `${parentName}/${element.tagName.toLowerCase()}:nth-${index}`;
  }

  function logicalKey(item) {
    return [
      item.role,
      item.label,
      item.destination || "",
      item.formId || "",
      item.section || "",
      item.type || ""
    ].join("|");
  }

  function createFingerprint(item) {
    const context = item.domContext || "";
    const stableAttributes = item.stableAttributes || "";
    const stableKey = [
      item.role,
      item.destination || "",
      item.formId || "",
      item.section || "",
      item.type || ""
    ].join("|");
    return `${hashText(stableKey)}.${hashText(`${context}|${stableAttributes}`)}`;
  }

  function scanPageElements(documentRef, host) {
    const doc = documentRef || (typeof document !== "undefined" ? document : null);
    if (!doc || !doc.querySelectorAll) throw new Error("Document unavailable");

    const selector = [
      "button", "a[href]", "input", "textarea", "select", "summary",
      "img[alt]", "form", "dialog", "nav",
      "[role='button']", "[role='link']", "[role='menuitem']", "[role='tab']",
      "[role='checkbox']", "[role='radio']", "[role='switch']", "[role='textbox']",
      "[role='searchbox']", "[role='combobox']", "[role='dialog']", "[role='navigation']",
      "[aria-expanded]", "[aria-haspopup]", "[aria-controls]"
    ].join(",");

    const candidates = [];
    doc.querySelectorAll(selector).forEach(element => {
      if (!isVisible(element, host, doc)) return;
      if (isSensitiveField(element)) return;
      if (element.matches?.("[aria-disabled='true'][aria-hidden='true'], [disabled][aria-hidden='true']")) return;
      candidates.push(element);
    });

    const elements = [];
    const duplicateCounts = new Map();
    for (const element of candidates) {
      const tag = element.tagName.toLowerCase();
      const role = roleOf(element);
      const category = categoryOf(element, role);
      const label = accessibleName(element, doc);
      const form = element.closest?.("form");
      const section = associationLabel(element, doc);
      const type = tag === "input"
        ? cleanText(element.getAttribute("type") || "text", 30)
        : tag === "button"
          ? cleanText(element.getAttribute("type") || "button", 30)
          : tag === "select"
            ? "select"
            : "";
      let destination = "";
      if (tag === "a") {
        try {
          const url = new URL(element.href, doc.location?.href || "https://local.invalid");
          destination = url.href;
        } catch {
          destination = cleanText(element.getAttribute("href"), 240);
        }
      }
      if (element.getAttribute("aria-controls")) {
        destination = `control:${cleanText(element.getAttribute("aria-controls"), 160)}`;
      }

      const options = tag === "select"
        ? [...(element.options || [])].slice(0, 30).map(option => cleanText(option.text, 80)).filter(Boolean)
        : [];
      const item = {
        tag,
        type,
        role,
        category,
        label,
        purpose: category === "Links"
          ? "Navigate or open another page or section"
          : category === "Forms"
            ? "Collect or submit related information"
            : category === "Dialogs"
              ? "Display a dialog or modal"
              : category === "Menus"
                ? "Display navigation options"
                : category === "Expandable"
                  ? "Expand or collapse related content"
                  : category === "Images"
                    ? "Show page image content"
                    : category === "Selects"
                      ? "Choose an option"
                      : ["Checkboxes", "Radio", "Switches"].includes(category)
                        ? "Toggle or select a setting"
                        : category === "Inputs"
                          ? "Enter or search for information"
                          : "Trigger an interface action",
        visible: true,
        disabled: Boolean(element.disabled || element.getAttribute("aria-disabled") === "true"),
        checked: element.checked === true,
        required: Boolean(element.required),
        name: cleanText(element.getAttribute("name"), 80),
        formId: form ? cleanText(form.id || form.getAttribute("name") || form.getAttribute("aria-label"), 80) : "",
        section,
        destination,
        href: tag === "a" ? destination : "",
        options,
        expanded: element.getAttribute("aria-expanded"),
        domContext: stableDomContext(element),
        stableAttributes: [
          element.id ? `id=${element.id}` : "",
          element.name ? `name=${element.name}` : "",
          element.getAttribute("data-testid") ? `data-testid=${element.getAttribute("data-testid")}` : "",
          element.getAttribute("href") ? `href=${element.getAttribute("href")}` : ""
        ].filter(Boolean).join("|")
      };
      item.fingerprint = createFingerprint(item);
      item.logicalKey = logicalKey(item);
      item.occurrence = (duplicateCounts.get(item.logicalKey) || 0) + 1;
      duplicateCounts.set(item.logicalKey, item.occurrence);
      elements.push({ ...item, element });
    }

    const occurrences = new Map();
    for (const item of elements) {
      const count = duplicateCounts.get(item.logicalKey) || 1;
      item.duplicate = count > 1;
      item.duplicateCount = count;
      occurrences.set(item.logicalKey, (occurrences.get(item.logicalKey) || 0) + 1);
      item.occurrence = occurrences.get(item.logicalKey);
      item.id = `E${elements.indexOf(item) + 1}`;
    }

    return {
      complete: true,
      incompleteReason: "",
      elements
    };
  }

  function sanitizeSnapshot(scan) {
    const elements = (scan?.elements || []).map(item => {
      const safe = { ...item };
      delete safe.element;
      delete safe.value;
      delete safe.inputValue;
      return safe;
    });
    return {
      complete: scan?.complete !== false,
      incompleteReason: scan?.incompleteReason || "",
      elements: elements.slice(0, MAX_BASELINE_ELEMENTS)
    };
  }

  function comparableItem(item) {
    return JSON.stringify({
      role: item.role,
      label: item.label,
      destination: item.destination || item.href || "",
      formId: item.formId || "",
      section: item.section || "",
      type: item.type || "",
      category: item.category,
      disabled: Boolean(item.disabled),
      checked: Boolean(item.checked),
      required: Boolean(item.required),
      options: item.options || [],
      expanded: item.expanded || null,
      purpose: item.purpose
    });
  }

  function compareSnapshots(previousSnapshot, currentSnapshot) {
    if (!previousSnapshot?.complete || !currentSnapshot?.complete) {
      return {
        status: "INCOMPLETE",
        newItems: [],
        removedItems: [],
        changedItems: [],
        unchangedItems: []
      };
    }
    const previous = new Map((previousSnapshot.elements || []).map(item => [item.fingerprint, item]));
    const current = new Map((currentSnapshot.elements || []).map(item => [item.fingerprint, item]));
    const newItems = [];
    const removedItems = [];
    const changedItems = [];
    const unchangedItems = [];

    for (const item of currentSnapshot.elements || []) {
      const oldItem = previous.get(item.fingerprint);
      if (!oldItem) newItems.push(item);
      else if (comparableItem(oldItem) !== comparableItem(item)) changedItems.push(item);
      else unchangedItems.push(item);
    }
    for (const item of previousSnapshot.elements || []) {
      if (!current.has(item.fingerprint)) removedItems.push(item);
    }

    return { status: "COMPLETE", newItems, removedItems, changedItems, unchangedItems };
  }

  window.UniAssistElementIntelligence = {
    MAX_BASELINE_ELEMENTS,
    isVisible,
    isSensitiveField,
    accessibleName,
    roleOf,
    categoryOf,
    associationLabel,
    stableDomContext,
    logicalKey,
    createFingerprint,
    scanPageElements,
    sanitizeSnapshot,
    compareSnapshots
  };
})();
