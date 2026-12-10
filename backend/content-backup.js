(() => {
  if (window.__uniAssistLoaded) {
    window.__uniAssistToggle?.();
    return;
  }

  window.__uniAssistLoaded = true;

  const host = document.createElement("div");
  host.id = "uniassist-host";
  host.style.cssText =
    "position:fixed;z-index:2147483647;right:22px;bottom:22px;";

  document.documentElement.appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = chrome.runtime.getURL("styles.css");
  shadow.appendChild(link);

  const visionStyle = document.createElement("style");

  visionStyle.textContent = `
    .composer-tools {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin: 8px 0 4px;
    }

    .vision-button {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 11px;
      border: 1px solid rgba(130, 100, 235, 0.42);
      border-radius: 9px;
      background: rgba(130, 100, 235, 0.14);
      color: var(--ua-text, #f5f5fa);
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background 160ms ease, opacity 160ms ease;
    }

    .vision-button:hover:not(:disabled) {
      background: rgba(130, 100, 235, 0.24);
    }

    .vision-button:disabled {
      opacity: 0.55;
      cursor: wait;
    }

    .vision-hint {
      color: var(--ua-muted, #9a9aaa);
      font-size: 10px;
      line-height: 1.35;
      text-align: right;
    }

    .scan-button {
      border-color: rgba(70, 170, 140, 0.48);
      background: rgba(70, 170, 140, 0.13);
    }

    .scan-button:hover:not(:disabled) {
      background: rgba(70, 170, 140, 0.24);
    }

    .scan-button:disabled {
      opacity: 0.55;
      cursor: wait;
    }

    .scan-results {
      display: grid;
      gap: 6px;
      margin-top: 9px;
    }

    .scan-result-button {
      width: 100%;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid rgba(130, 130, 150, 0.25);
      background: rgba(130, 130, 150, 0.10);
      color: inherit;
      text-align: left;
      font: inherit;
      font-size: 12px;
      cursor: pointer;
    }

    .scan-result-button:hover {
      background: rgba(130, 100, 235, 0.20);
    }
  `;

  shadow.appendChild(visionStyle);

  const app = document.createElement("div");

  app.innerHTML = `
    <button class="launcher" aria-label="Open UniAssist">
      <span class="launcher-icon">✦</span>
    </button>

    <section class="panel" aria-label="UniAssist assistant" hidden>
      <header class="topbar">
        <div class="brand">
          <div class="brand-mark">✦</div>
          <div>
            <strong>UniAssist</strong>
            <small><span class="status-dot"></span> AI Online</small>
          </div>
        </div>

        <div class="header-actions">
          <button class="icon-button theme-button" title="Toggle theme">◐</button>
          <button class="icon-button close-button" title="Close">×</button>
        </div>
      </header>

      <div class="page-context">
        <span class="context-label">CURRENT WEBSITE</span>
        <strong class="page-title"></strong>
        <span class="page-host"></span>
      </div>

      <main class="conversation">
        <div class="welcome">
          <div class="welcome-icon">✦</div>
          <h2>नमस्ते! 👋</h2>
          <p>मैं UniAssist हूँ। बताइए, मैं आपकी क्या मदद कर सकता हूँ?</p>

          <div class="suggestions">
            <button class="suggestion" data-prompt="यह वेबसाइट किस काम आती है?">
              यह वेबसाइट समझाओ
            </button>

            <button class="suggestion" data-prompt="इस पेज पर क्या जानकारी है?">
              इस पेज में क्या है?
            </button>

            <button class="suggestion" data-prompt="मुझे इस वेबसाइट पर शुरुआत कैसे करनी चाहिए?">
              शुरुआत कैसे करूँ?
            </button>
          </div>
        </div>

        <div class="messages" aria-live="polite"></div>
      </main>

      <form class="composer">
        <textarea rows="1" placeholder="अपना सवाल लिखें..." aria-label="अपना सवाल लिखें"></textarea>

        <div class="composer-tools">
          <button class="vision-button" type="button" title="Visible browser tab का screenshot लेकर AI से सवाल पूछें">
            📷 स्क्रीन देखें
          </button>

          <button class="vision-button scan-button" type="button" title="इस पेज के visible buttons, links और fields scan करें">
            🔎 Scan Elements
          </button>

          <span class="vision-hint">Page Scanner</span>
        </div>

        <div class="composer-bottom">
          <span class="privacy-note">Powered by Groq AI</span>
          <button class="send-button" type="submit">↑</button>
        </div>
      </form>

      <footer>UniAssist · Your AI Assistant</footer>
    </section>
  `;

  shadow.appendChild(app);

  const $ = (selector) => shadow.querySelector(selector);

  const panel = $(".panel");
  const launcher = $(".launcher");
  const input = $("textarea");
  const messages = $(".messages");
  const welcome = $(".welcome");
  const sendButton = $(".send-button");
  const visionButton = $(".vision-button:not(.scan-button)");
  const scanButton = $(".scan-button");
    $(".page-title").textContent = document.title || "Untitled Page";
  $(".page-host").textContent = location.hostname;

  function setOpen(open) {
    panel.hidden = !open;
    launcher.hidden = open;

    if (open) input.focus();
  }

  function toggle() {
    setOpen(panel.hidden);
  }

  window.__uniAssistToggle = toggle;

  launcher.addEventListener("click", toggle);

  $(".close-button").addEventListener("click", () => {
    setOpen(false);
  });

  // WEBSITE THEME DETECTION

  let manualTheme = null;
  let detectedTheme = "dark";

  function parseColor(value) {
    if (!value || value === "transparent") return null;

    const match = value.match(/rgba?\(([^)]+)\)/i);

    if (!match) return null;

    const parts = match[1].split(",").map(Number);

    if (parts.length < 3 || parts.some(Number.isNaN)) {
      return null;
    }

    if (parts.length > 3 && parts[3] === 0) {
      return null;
    }

    return {
      r: parts[0],
      g: parts[1],
      b: parts[2]
    };
  }

  function luminance(color) {
    const values = [color.r, color.g, color.b].map(value => {
      value /= 255;

      return value <= 0.04045
        ? value / 12.92
        : Math.pow((value + 0.055) / 1.055, 2.4);
    });

    return (
      0.2126 * values[0] +
      0.7152 * values[1] +
      0.0722 * values[2]
    );
  }

  function colorString(color) {
    return `rgb(${color.r}, ${color.g}, ${color.b})`;
  }

  function getPageBackground() {
    const candidates = [
      document.querySelector("main"),
      document.querySelector('[role="main"]'),
      document.querySelector("article"),
      document.body,
      document.documentElement
    ].filter(Boolean);

    for (const element of candidates) {
      const color = parseColor(
        getComputedStyle(element).backgroundColor
      );

      if (color && luminance(color) > 0.015) {
        return color;
      }
    }

    return null;
  }

  function getPageAccent() {
    const candidates = [
      ...document.querySelectorAll(
        "a, button, [role='button'], input[type='submit']"
      )
    ].slice(0, 100);

    for (const element of candidates) {
      if (host.contains(element)) continue;

      const style = getComputedStyle(element);

      const background = parseColor(style.backgroundColor);
      const foreground = parseColor(style.color);

      for (const color of [background, foreground]) {
        if (!color) continue;

        const highest = Math.max(color.r, color.g, color.b);
        const lowest = Math.min(color.r, color.g, color.b);

        if (highest - lowest > 35 && highest > 65) {
          return color;
        }
      }
    }

    return { r: 130, g: 100, b: 235 };
  }

  function applyTheme() {
    const theme = manualTheme || detectedTheme;

    host.dataset.theme = theme;

    const accent = getPageAccent();

    host.style.setProperty("--ua-accent", colorString(accent));

    const rgb = `${accent.r}, ${accent.g}, ${accent.b}`;

    host.style.setProperty("--ua-accent-rgb", rgb);

    $(".theme-button").textContent =
      theme === "dark" ? "☀" : "☾";
  }

  function detectWebsiteTheme() {
    const background = getPageBackground();

    if (background) {
      detectedTheme = luminance(background) > 0.45
        ? "light"
        : "dark";
    } else {
      detectedTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches ? "dark" : "light";
    }

    applyTheme();
  }

  $(".theme-button").addEventListener("click", () => {
    const current = manualTheme || detectedTheme;

    manualTheme = current === "dark" ? "light" : "dark";

    applyTheme();
  });

  detectWebsiteTheme();

  let themeTimer;

 const observer = new MutationObserver((mutations) => {
    if (manualTheme) return;

    const pageChanged = mutations.some(mutation => {
      return mutation.target !== host &&
        !host.contains(mutation.target);
    });

    if (!pageChanged) return;

    clearTimeout(themeTimer);

    themeTimer = setTimeout(detectWebsiteTheme, 350);
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style", "data-theme"],
    subtree: true
  });

  const colorScheme = window.matchMedia(
    "(prefers-color-scheme: dark)"
  );

  colorScheme.addEventListener?.("change", () => {
    if (!manualTheme) detectWebsiteTheme();
  });

  // CHAT MESSAGES

  function addMessage(text, type) {
    const bubble = document.createElement("div");

    bubble.className = `message ${type}`;
    bubble.textContent = text;

    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;

    return bubble;
  }

  // WEBSITE INFORMATION READER  // WEBSITE INFORMATION READER

  function pageSummary() {
    function isVisible(element) {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();

      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity) !== 0 &&
        rect.width > 0 &&
        rect.height > 0 &&
        !host.contains(element)
      );
    }

    function cleanText(value, maxLength = 300) {
      return (value || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxLength);
    }

    const contentRoot =
      document.querySelector("main, [role='main'], article") ||
      document.body;

    const headings = [
      ...contentRoot.querySelectorAll("h1, h2, h3, h4")
    ]
      .filter(isVisible)
      .map(element => ({
        tag: element.tagName.toLowerCase(),
        text: cleanText(element.innerText, 200)
      }))
      .filter(item => item.text)
      .slice(0, 20);

    const pageText = cleanText(
      contentRoot.innerText || document.body?.innerText,
      10000
    );

    const links = [
      ...document.querySelectorAll("a[href]")
    ]
      .filter(isVisible)
      .map(link => {
        let url = "";

        try {
          const parsed = new URL(link.href);
          url = parsed.origin + parsed.pathname;
        } catch {}

        return {
          text: cleanText(
            link.innerText || link.getAttribute("aria-label"),
            120
          ),
          url
        };
      })
      .filter(item => item.text || item.url)
      .slice(0, 30);

    const buttons = [
      ...document.querySelectorAll(
        "button, [role='button'], input[type='button'], input[type='submit']"
      )
    ]
      .filter(isVisible)
      .map(button => ({
        text: cleanText(
          button.innerText ||
          button.value ||
          button.getAttribute("aria-label") ||
          button.title,
          120
        ),
        disabled: Boolean(button.disabled)
      }))
      .filter(item => item.text)
      .slice(0, 30);

    const forms = [
      ...document.querySelectorAll("form")
    ]
      .filter(isVisible)
      .slice(0, 10)
      .map((form, index) => ({
        formNumber: index + 1,

        fields: [
          ...form.querySelectorAll(
            "input:not([type='password']):not([type='hidden']), textarea, select"
          )
        ]
          .filter(isVisible)
          .slice(0, 15)
          .map(field => ({
            type: field.tagName.toLowerCase() === "input"
              ? field.type
              : field.tagName.toLowerCase(),

            label: cleanText(
              field.labels?.[0]?.innerText ||
              field.getAttribute("aria-label") ||
              field.placeholder ||
              field.name,
              100
            ),

            required: Boolean(field.required),
            disabled: Boolean(field.disabled)
          }))
      }));

    const images = [
      ...document.querySelectorAll("img")
    ]
      .filter(isVisible)
      .map(image => ({
        description: cleanText(
          image.alt || image.title,
          200
        )
      }))
      .filter(image => image.description)
      .slice(0, 20);

    return {
      title: document.title || "Untitled Page",
      url: location.origin + location.pathname,
      website: location.hostname,
      headings,
      pageText,
      links,
      buttons,
      forms,
      images,
      note: "Read-only webpage information. No user input values or passwords are collected."
    };
  }  // SMART ELEMENT SCANNER
  // READ-ONLY: यह वेबसाइट के buttons को खुद click नहीं करता।

  // SMART ELEMENT DETECTION 2.0

  function scanPageElements() {
    const selector = [
      "button",
      "a[href]",
      "input:not([type='hidden']):not([type='password'])",
      "textarea",
      "select",
      "[role='button']",
      "[role='link']",
      "[role='menuitem']",
      "[role='tab']",
      "[role='checkbox']",
      "[role='radio']",
      "[role='switch']",
      "[tabindex]:not([tabindex='-1'])"
    ].join(",");

    const visible = (element) => {
      if (
        !element ||
        host.contains(element) ||
        !element.isConnected
      ) return false;

      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();

      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity) !== 0 &&
        rect.width > 0 &&
        rect.height > 0
      );
    };

    const labelOf = (element) => {
      const labelledBy = element.getAttribute("aria-labelledby");

      const labelNode = labelledBy
        ? document.getElementById(labelledBy)
        : null;

      const label =
        element.labels?.[0]?.innerText ||
        labelNode?.innerText ||
        element.getAttribute("aria-label") ||
        element.getAttribute("title") ||
        element.getAttribute("placeholder") ||
        element.innerText ||
        element.textContent ||
        "";

      return String(label)
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 110) ||
        element.tagName.toLowerCase();
    };

    const getType = (element) => {
      const tag = element.tagName.toLowerCase();
      const role = element.getAttribute("role");

      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select"
      ) return "Inputs";

      if (role === "tab") return "Tabs";

      if (tag === "a" || role === "link") {
        return "Links";
      }

      return "Buttons";
    };

    const getPurpose = (element, label) => {
      const text = (
        label + " " +
        (element.getAttribute("type") || "") + " " +
        (element.getAttribute("role") || "")
      ).toLowerCase();

      if (/search|खोज/.test(text))
        return "Search करने के लिए";

      if (/account|profile|avatar/.test(text))
        return "Account या Profile खोलने के लिए";

      if (/notification|bell/.test(text))
        return "Notifications देखने के लिए";

      if (/create|upload/.test(text))
        return "Content बनाने या upload करने के लिए";

      if (/subscribe/.test(text))
        return "Channel subscribe करने के लिए";

      if (/menu|navigation/.test(text))
        return "Navigation या menu खोलने के लिए";

      if (/checkbox|radio|switch/.test(text))
        return "Setting या option चुनने के लिए";

      if (
        element.tagName === "INPUT" ||
        element.tagName === "TEXTAREA" ||
        element.tagName === "SELECT"
      ) {
        return "जानकारी भरने या option चुनने के लिए";
      }

      if (element.tagName === "A")
        return "दूसरे page या section पर जाने के लिए";

      if (element.getAttribute("role") === "tab")
        return "इस section या category को खोलने के लिए";

      return "इस option का काम इसके label पर निर्भर करता है";
    };

    const candidates = [
      ...document.querySelectorAll(selector)
    ].filter(visible);

    const elements = [];
    const seen = new WeakSet();

    for (const element of candidates) {
      const label = labelOf(element);

      let parent = element.parentElement;
      let duplicate = false;

      while (parent && parent !== document.body) {
        if (seen.has(parent)) {
          const parentLabel = labelOf(parent);

          const sameRole =
            (parent.getAttribute("role") || "") ===
            (element.getAttribute("role") || "");

          if (
            parentLabel.toLowerCase() === label.toLowerCase() &&
            sameRole
          ) {
            duplicate = true;
            break;
          }
        }

        parent = parent.parentElement;
      }

      if (duplicate) continue;

      seen.add(element);

      elements.push({
        id: `E${elements.length + 1}`,
        element,
        tag: element.tagName.toLowerCase(),
        role: element.getAttribute("role") || "",
        label,
        category: getType(element),
        purpose: getPurpose(element, label),
        disabled: Boolean(
          element.disabled ||
          element.getAttribute("aria-disabled") === "true"
        ),
        href: element.tagName === "A"
          ? element.getAttribute("href")
          : ""
      });

      if (elements.length >= 100) break;
    }

    return elements;
  }


  // DISPLAY SCAN RESULTS

  function showScanResults() {
    const elements = scanPageElements();
    const container = $(".messages");

    if (!container) return;

    const groups = {
      Buttons: [],
      Links: [],
      Inputs: [],
      Tabs: []
    };

    elements.forEach((item) => {
      if (groups[item.category]) {
        groups[item.category].push(item);
      }
    });

    const resultBox = document.createElement("div");
    resultBox.className = "scan-results";

    const heading = document.createElement("div");
    heading.className = "scan-heading";
    heading.textContent =
      `🔎 ${elements.length} interactive elements मिले`;

    resultBox.appendChild(heading);

    if (elements.length === 0) {
      const empty = document.createElement("p");
      empty.textContent =
        "इस पेज पर कोई visible interactive element नहीं मिला।";

      resultBox.appendChild(empty);
    }

    Object.entries(groups).forEach(([category, items]) => {
      if (!items.length) return;

      const section = document.createElement("div");
      section.className = "scan-category";

      const title = document.createElement("div");
      title.className = "scan-category-title";
      title.textContent = `${category} (${items.length})`;

      section.appendChild(title);

      items.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "scan-result-button";

        const name = document.createElement("span");
        name.className = "scan-item-name";
        name.textContent = `${item.id} · ${item.label}`;

        const purpose = document.createElement("small");
        purpose.className = "scan-item-purpose";
        purpose.textContent = item.purpose;

        button.appendChild(name);
        button.appendChild(purpose);

        if (item.disabled) {
          button.classList.add("scan-disabled");
          button.title = "यह element disabled है";
        }

        button.addEventListener("click", () => {
          if (!item.element.isConnected) {
            addMessage(
              "यह element अब webpage पर मौजूद नहीं है। दोबारा Scan करो।",
              "assistant"
            );
            return;
          }

          item.element.scrollIntoView({
            behavior: "smooth",
            block: "center"
          });

          const oldOutline = item.element.style.outline;
          const oldOffset = item.element.style.outlineOffset;

          item.element.style.outline = "3px solid #8264eb";
          item.element.style.outlineOffset = "3px";

          setTimeout(() => {
            if (item.element.isConnected) {
              item.element.style.outline = oldOutline;
              item.element.style.outlineOffset = oldOffset;
            }
          }, 2200);

          addMessage(
            `${item.id}: ${item.label}\nकाम: ${item.purpose}\nCategory: ${item.category}\n\nElement highlight कर दिया गया है।`,
            "assistant"
          );
        });

        section.appendChild(button);
      });

      resultBox.appendChild(section);
    });

    container.appendChild(resultBox);
    container.scrollTop = container.scrollHeight;
  }



  // SMART CHAT + TASK PLANNER

  async function submitQuestion(value) {
    const question = value.trim();

    if (!question || sendButton.disabled) return;

    welcome.hidden = true;

    addMessage(question, "user");

    input.value = "";
    sendButton.disabled = true;

    const taskPattern =
      /\b(fill|upload|download|create|open|send|edit|delete|publish|apply|book|search|find|make|organize|save|install|change|complete|submit)\b|कर दो|करना है|भर दो|भरना है|बना दो|खोलो|अपलोड|डाउनलोड|भेज दो|ढूंढो|ढूँढो|तैयार करो|पूरा करो|काम करो/i;

    const isTask = taskPattern.test(question);

    const loading = addMessage(
      isTask
        ? "UniAssist आपका task समझ रहा है..."
        : "UniAssist सोच रहा है...",
      "assistant"
    );

    try {
      const endpoint = isTask
        ? "http://127.0.0.1:3000/plan"
        : "http://127.0.0.1:3000/chat";

      const requestBody = isTask
        ? {
            task: question,
            pageContext: JSON.stringify(pageSummary())
          }
        : {
            message: question,
            pageContext: JSON.stringify(pageSummary())
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed.");
      }

      if (isTask) {
        loading.textContent =
          "📋 Task Plan:\n\n" +
          (data.plan || "Plan नहीं मिला।");
      } else {
        loading.textContent =
          data.reply || "मुझे कोई जवाब नहीं मिला।";
      }

    } catch (error) {
      console.error("UniAssist error:", error);

      loading.textContent =
        "माफ़ कीजिए, AI से कनेक्शन नहीं हो पाया। कृपया Backend चालू है या नहीं, जाँचें।";

    } finally {
      sendButton.disabled = false;
      input.focus();
    }
  }  // SCREENSHOT VISION

  async function analyzeScreenshot() {
    if (visionButton.disabled || sendButton.disabled) return;

    const approved = window.confirm(
      "UniAssist browser tab का screenshot लेकर Groq AI को भेजेगा।\n\nकृपया passwords और private जानकारी वाली स्क्रीन capture न करें।\n\nक्या आप आगे बढ़ना चाहते हैं?"
    );

    if (!approved) return;

    const question = input.value.trim() ||
      "इस स्क्रीन पर क्या दिखाई दे रहा है? इसे सरल भाषा में समझाओ और जरूरी buttons या options बताओ।";

    welcome.hidden = true;

    addMessage("📷 स्क्रीन का विश्लेषण: " + question, "user");

    input.value = "";
    input.disabled = true;
    sendButton.disabled = true;
    visionButton.disabled = true;

    const loading = addMessage(
      "UniAssist screenshot capture कर रहा है...",
      "assistant"
    );

    const previousVisibility = host.style.visibility;

    try {
      // Temporarily hide UniAssist from the screenshot.
      host.style.visibility = "hidden";

      await new Promise(resolve => setTimeout(resolve, 180));

      // Capture screenshot through background.js.
      const capture = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage(
          { type: "UNIASSIST_CAPTURE_SCREEN" },
          response => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }

            resolve(response);
          }
        );
      });

      if (capture?.error) {
        throw new Error(capture.error);
      }

      if (!capture?.imageData) {
        throw new Error("Screenshot नहीं मिला।");
      }

      // Show UniAssist again while AI analyzes the screenshot.
      host.style.visibility = previousVisibility;

      loading.textContent = "Screenshot मिल गया। AI स्क्रीन समझ रहा है...";

      // Send the image through background.js.
      const result = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage(
          {
            type: "UNIASSIST_ANALYZE_IMAGE",
            imageData: capture.imageData,
            question
          },
          response => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }

            resolve(response);
          }
        );
      });

      if (result?.error) {
        throw new Error(result.error);
      }

      loading.textContent =
        result?.analysis || "AI से कोई जवाब नहीं मिला।";

    } catch (error) {
      console.error("UniAssist Screenshot Vision error:", error);

      loading.textContent =
        "Screenshot analyze नहीं हो पाया: " +
        (error.message || "कृपया Backend जाँचें।");

    } finally {
      host.style.visibility = previousVisibility;

      input.disabled = false;
      sendButton.disabled = false;
      visionButton.disabled = false;

      input.focus();
    }
  }

  // EVENT LISTENERS

  visionButton.addEventListener("click", analyzeScreenshot);
  scanButton.addEventListener("click", showScanResults);

  $(".composer").addEventListener("submit", (event) => {
    event.preventDefault();
    submitQuestion(input.value);
  });

  shadow.querySelectorAll(".suggestion").forEach(button => {
    button.addEventListener("click", () => {
      submitQuestion(button.dataset.prompt);
    });
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitQuestion(input.value);
    }
  });

})();