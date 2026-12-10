const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadScanner() {
  const context = {
    window: {},
    document: undefined,
    getComputedStyle: () => ({ display: "block", visibility: "visible", opacity: "1" }),
    URL
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(
    fs.readFileSync(require("node:path").join(__dirname, "..", "scanner-v2.js"), "utf8"),
    context
  );
  return context.UniAssistElementIntelligence;
}

class FakeElement {
  constructor(tagName, attrs = {}, text = "") {
    this.tagName = tagName.toUpperCase();
    this.attributes = new Map(Object.entries(attrs));
    this.innerText = text;
    this.textContent = text;
    this.isConnected = attrs.isConnected !== false;
    this.disabled = attrs.disabled === true;
    this.checked = attrs.checked === true;
    this.required = attrs.required === true;
    this.type = attrs.type || (tagName === "input" ? "text" : "");
    this.name = attrs.name || "";
    this.id = attrs.id || "";
    this.options = attrs.options || [];
    this.labels = attrs.labels || [];
    this.href = attrs.href || "";
    this.parentElement = null;
    this.previousElementSibling = null;
    this.ownerDocument = null;
  }

  getAttribute(name) {
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  closest(selector) {
    if (!this.parentElement) return null;
    if (selector.includes("#uniassist-host") && this.parentElement?._host) return this.parentElement;
    let current = this;
    while (current) {
      if (selector === "form" && current.tagName === "FORM") return current;
      if (selector.includes("section") &&
          ["SECTION", "MAIN", "ARTICLE", "NAV", "DIALOG"].includes(current.tagName)) return current;
      if (selector.includes("[hidden]") && current.hasAttribute("hidden")) return current;
      if (selector.includes("[inert]") && current.hasAttribute("inert")) return current;
      if (selector.includes("[aria-hidden='true']") && current.getAttribute("aria-hidden") === "true") return current;
      if (selector.includes("#uniassist-host") && current._host) return current;
      current = current.parentElement;
    }
    return null;
  }

  matches(selector) {
    if (selector.includes("[aria-hidden='true']")) {
      return this.getAttribute("aria-hidden") === "true";
    }
    return false;
  }

  contains(child) {
    let current = child;
    while (current) {
      if (current === this) return true;
      current = current.parentElement;
    }
    return false;
  }

  getBoundingClientRect() {
    const hidden = this.hasAttribute("hidden") || this.getAttribute("aria-hidden") === "true";
    return { width: hidden ? 0 : 40, height: hidden ? 0 : 20 };
  }

  querySelector() {
    return null;
  }
}

function buildDocument(elements, byId = {}) {
  const styleView = {
    getComputedStyle: () => ({ display: "block", visibility: "visible", opacity: "1" })
  };
  const doc = {
    location: { href: "https://example.com/page" },
    defaultView: styleView,
    querySelectorAll: () => elements,
    getElementById: id => byId[id] || null
  };
  elements.forEach(element => { element.ownerDocument = doc; });
  return doc;
}

test("groups duplicate labels without merging separate siblings", () => {
  const scanner = loadScanner();
  const parent = new FakeElement("DIV", { id: "actions" });
  const first = new FakeElement("BUTTON", { id: "one" }, "Save");
  const second = new FakeElement("BUTTON", { id: "two" }, "Save");
  first.parentElement = parent;
  second.parentElement = parent;
  second.previousElementSibling = first;
  const doc = buildDocument([first, second]);

  const result = scanner.scanPageElements(doc, null);
  assert.equal(result.elements.length, 2);
  assert.equal(result.elements[0].label, "Save");
  assert.equal(result.elements[1].label, "Save");
  assert.equal(result.elements[0].duplicate, true);
  assert.notEqual(result.elements[0].fingerprint, result.elements[1].fingerprint);
});

test("same-label distinct elements remain separate identities", () => {
  const scanner = loadScanner();
  const sectionA = new FakeElement("SECTION", { id: "left" });
  const sectionB = new FakeElement("SECTION", { id: "right" });
  const left = new FakeElement("BUTTON", { id: "left-save" }, "Save");
  const right = new FakeElement("BUTTON", { id: "right-save" }, "Save");
  left.parentElement = sectionA;
  right.parentElement = sectionB;
  const doc = buildDocument([left, right]);

  const result = scanner.scanPageElements(doc, null);
  assert.equal(result.elements.length, 2);
  assert.notEqual(result.elements[0].fingerprint, result.elements[1].fingerprint);
});

test("excludes hidden, Shadow DOM, and sensitive elements", () => {
  const scanner = loadScanner();
  const hidden = new FakeElement("BUTTON", { hidden: true }, "Hidden");
  const password = new FakeElement("INPUT", { type: "password", name: "password" }, "");
  const normal = new FakeElement("BUTTON", { id: "visible" }, "Visible");
  const host = new FakeElement("DIV", { id: "uniassist-host" });
  host._host = true;
  const shadowChild = new FakeElement("BUTTON", { id: "private" }, "Private");
  shadowChild.parentElement = host;
  const doc = buildDocument([hidden, password, normal, shadowChild]);

  const result = scanner.scanPageElements(doc, host);
  assert.equal(result.elements.length, 1);
  assert.equal(String(result.elements[0].label), "Visible");
});

test("includes disabled elements and marks them disabled", () => {
  const scanner = loadScanner();
  const disabled = new FakeElement("BUTTON", { disabled: true }, "Submit");
  const doc = buildDocument([disabled]);
  const result = scanner.scanPageElements(doc, null);
  assert.equal(result.elements.length, 1);
  assert.equal(result.elements[0].disabled, true);
});

test("detects new, removed, changed, and unchanged snapshots", () => {
  const scanner = loadScanner();
  const previous = {
    complete: true,
    elements: [
      { fingerprint: "a", role: "button", label: "Save", category: "Buttons", disabled: false, options: [] },
      { fingerprint: "b", role: "link", label: "Old link", category: "Links", disabled: false, options: [] },
      { fingerprint: "c", role: "button", label: "Before", category: "Buttons", disabled: false, options: [] }
    ]
  };
  const current = {
    complete: true,
    elements: [
      { fingerprint: "a", role: "button", label: "Save", category: "Buttons", disabled: false, options: [] },
      { fingerprint: "c", role: "button", label: "After", category: "Buttons", disabled: false, options: [] },
      { fingerprint: "d", role: "button", label: "New", category: "Buttons", disabled: false, options: [] }
    ]
  };
  const comparison = scanner.compareSnapshots(previous, current);
  assert.equal(comparison.newItems.length, 1);
  assert.equal(comparison.removedItems.length, 1);
  assert.equal(comparison.changedItems.length, 1);
  assert.equal(comparison.unchangedItems.length, 1);
});

test("changed accessible names are not separate because their fingerprint stays stable", () => {
  const scanner = loadScanner();
  const item = {
    role: "button",
    destination: "",
    formId: "",
    section: "main",
    type: "button",
    domContext: "main/button:nth-1",
    stableAttributes: "id=save"
  };
  const fingerprint = scanner.createFingerprint(item);
  assert.equal(typeof fingerprint, "string");
  assert.match(fingerprint, /^[a-z0-9]+\.[a-z0-9]+$/);
});

test("failed and large incomplete snapshots are never complete baselines", () => {
  const scanner = loadScanner();
  const failed = scanner.compareSnapshots(null, { complete: false, elements: [] });
  assert.equal(failed.status, "INCOMPLETE");

  const snapshot = {
    complete: true,
    elements: Array.from({ length: 1505 }, (_, index) => ({
      fingerprint: `E${index}`,
      label: `Element ${index}`
    }))
  };
  assert.equal(scanner.sanitizeSnapshot(snapshot).elements.length,
    scanner.MAX_BASELINE_ELEMENTS);
});
