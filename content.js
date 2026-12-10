(() => {
  if (window.__uniAssistLoaded) {
    window.__uniAssistToggle?.();
    return;
  }

  window.__uniAssistLoaded = true;
  // NATURAL CONVERSATION MEMORY
let conversationHistory = [];

let voiceEnabled = true;
let lastSpokenText = "";
let speechRecognition = null;
let recognitionActive = false;
let recognitionLanguage = "hi-IN";
let recognitionBaseText = "";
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
    <button class="launcher" aria-label="Open UniAssist" type="button">
      <span class="launcher-icon">✦</span>
    </button>

    <section class="panel" aria-label="UniAssist assistant" hidden>
      <header class="ua-top">
        <div class="ua-brand">
          <div class="ua-logo">✦</div>
          <div><div>UNIASSIST</div><div class="ua-status">● CHECKING...</div></div>
        </div>
        <div class="ua-actions">
          <button class="theme-button" type="button" title="Toggle theme">◐</button>
          <button class="display-button mini-button" type="button" title="Mini Orb" aria-label="Minimize to mini orb">–</button>
          <button class="display-button side-button" type="button" title="Side Panel" aria-label="Open as side panel">▯</button>
          <button class="display-button floating-button" type="button" title="Floating Window" aria-label="Open as floating window">□</button>
          <button class="display-button fullscreen-button" type="button" title="Full Screen" aria-label="Open full screen">⛶</button>
          <button class="close-button" type="button" title="Close">×</button>
        </div>
      </header>

      <div class="ua-left-column">
        <aside class="ua-card ua-notifications">
          <div class="ua-card-title">◈ NOTIFICATIONS</div>
          <div class="ua-notice"><strong>System Online</strong><small>UniAssist is ready.</small></div>
          <div class="ua-notice"><strong>Website Connected</strong><small>Page context available.</small></div>
        </aside>

        <section class="ua-card ua-chat">
          <div class="ua-card-title">✦ AI CHAT</div>
          <main class="conversation">
            <div class="welcome">
              <h2>नमस्ते! 👋</h2>
              <p>मैं UniAssist हूँ। बताइए, मैं आपकी क्या मदद कर सकता हूँ?</p>
              <div class="suggestions">
                <button class="suggestion" type="button" data-prompt="यह वेबसाइट किस काम आती है?">यह वेबसाइट समझाओ</button>
                <button class="suggestion" type="button" data-prompt="इस पेज पर क्या जानकारी है?">इस पेज में क्या है?</button>
                <button class="suggestion" type="button" data-prompt="मुझे इस वेबसाइट पर शुरुआत कैसे करनी चाहिए?">शुरुआत कैसे करूँ?</button>
              </div>
            </div>
            <div class="messages" aria-live="polite"></div>
          </main>
          <form class="composer">
            <textarea rows="2" placeholder="अपना सवाल लिखें..." aria-label="अपना सवाल लिखें"></textarea>
            <div class="composer-tools">
              <button class="vision-button" type="button" title="Screenshot लेकर AI से सवाल पूछें">📷 स्क्रीन देखें</button>
              <button class="vision-button scan-button" type="button" title="इस पेज के visible buttons, links और fields scan करें">🔎 Scan Elements</button>
              <span class="vision-hint">Page Scanner</span>
            </div>
            <div class="composer-bottom"><span class="privacy-note">Powered by Groq AI</span><button class="send-button" type="submit" aria-label="Send">↑</button></div>
          </form>
        </section>
      </div>

      <main class="ua-center">
        <div class="ua-center-content">
          <div class="ua-energy-stage" data-state="idle" role="img" aria-label="UniAssist AI energy orb">
            <div class="orb-particles" aria-hidden="true"></div>
            <div class="orb-wave orb-wave-one" aria-hidden="true"></div>
            <div class="orb-wave orb-wave-two" aria-hidden="true"></div>
            <div class="orb-halo" aria-hidden="true"></div>
            <div class="ai-orb" aria-hidden="true">
              <div class="orb-core"></div>
              <div class="orb-shine"></div>
            </div>
            <div class="orb-status" aria-live="polite"><span></span><strong>AI ORB</strong><em>Idle</em></div>
          </div>
        </div>
      </main>

      <div class="ua-right-column">
        <aside class="ua-card ua-info">
          <div class="ua-card-title">◈ WEBSITE / SYSTEM</div>
          <p><strong class="page-title"></strong><br><span class="page-host"></span></p>
          <div class="ua-system-row"><span>Context</span><strong>Connected</strong></div>
          <div class="ua-system-row"><span>Scanner</span><strong>Ready</strong></div>
          <div class="ua-system-row"><span>Task Engine</span><strong>Enabled</strong></div>
        </aside>

        <aside class="ua-card ua-audio">
          <div class="ua-card-title">♫ AUDIO CONTROL</div>
          <div class="ua-audio-line">Voice output: Ready<br>Speech input: On demand</div>
          <div class="ua-audio-state" aria-live="polite">◉ Voice ready · Mic starts only when you press it</div>
          <div class="ua-voice-controls"></div>
        </aside>
      </div>
      <button class="ua-side-resize" type="button" aria-label="Resize side panel"></button>
      <span class="ua-float-resize resize-n" data-resize="n"></span>
      <span class="ua-float-resize resize-s" data-resize="s"></span>
      <span class="ua-float-resize resize-e" data-resize="e"></span>
      <span class="ua-float-resize resize-w" data-resize="w"></span>
      <span class="ua-float-resize resize-nw" data-resize="nw"></span>
      <span class="ua-float-resize resize-ne" data-resize="ne"></span>
      <span class="ua-float-resize resize-sw" data-resize="sw"></span>
      <span class="ua-float-resize resize-se" data-resize="se"></span>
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

  function setOrbState(state) {
    const allowedStates = ["idle", "listening", "thinking", "happy", "error"];
    const nextState = allowedStates.includes(state) ? state : "idle";
    const stage = $(".ua-energy-stage");
    host.dataset.orbState = nextState;
    if (!stage) return;

    stage.dataset.state = nextState;
    const status = stage.querySelector(".orb-status em");
    const labels = {
      idle: "Idle",
      listening: "Listening",
      thinking: "Thinking",
      happy: "Success",
      error: "Attention"
    };
    if (status) status.textContent = labels[nextState];
  }

  let displayMode = "fullscreen";
  let previousDisplayMode = "fullscreen";
  let floatingRect = null;
  let sideWidth = 420;

  const minFloatingWidth = 480;
  const minFloatingHeight = 520;

  function clamp(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
  }

  function setFloatingRect(rect) {
    floatingRect = {
      left: clamp(rect.left, 10, Math.max(10, window.innerWidth - rect.width - 10)),
      top: clamp(rect.top, 10, Math.max(10, window.innerHeight - rect.height - 10)),
      width: clamp(rect.width, Math.min(minFloatingWidth, window.innerWidth - 20), window.innerWidth - 20),
      height: clamp(rect.height, Math.min(minFloatingHeight, window.innerHeight - 20), window.innerHeight - 20)
    };

    host.style.setProperty("--ua-float-left", `${floatingRect.left}px`);
    host.style.setProperty("--ua-float-top", `${floatingRect.top}px`);
    host.style.setProperty("--ua-float-width", `${floatingRect.width}px`);
    host.style.setProperty("--ua-float-height", `${floatingRect.height}px`);
  }

  function applyDisplayMode(mode, remember = true) {
    $(".mini-button")?.classList.remove("active-display");
    $(".side-button")?.classList.remove("active-display");
    $(".floating-button")?.classList.remove("active-display");
    $(".fullscreen-button")?.classList.remove("active-display");
    const activeButton = mode === "mini"
      ? $(".mini-button")
      : mode === "side-panel"
        ? $(".side-button")
        : mode === "floating"
          ? $(".floating-button")
          : $(".fullscreen-button");
    activeButton?.classList.add("active-display");

    if (mode === "mini") {
      if (displayMode !== "mini") previousDisplayMode = displayMode;
      host.dataset.displayMode = "mini";
      panel.hidden = true;
      launcher.hidden = false;
      if (remember) displayMode = "mini";
      stopVoiceInput();
      return;
    }

    if (displayMode === "mini") {
      panel.hidden = false;
      launcher.hidden = true;
    }

    if (!["fullscreen", "side-panel", "floating"].includes(mode)) return;
    displayMode = mode;
    host.dataset.displayMode = mode;
    panel.hidden = false;
    launcher.hidden = true;

    if (mode === "side-panel") {
      sideWidth = clamp(sideWidth, 320, Math.min(620, window.innerWidth - 40));
      host.style.setProperty("--ua-side-width", `${sideWidth}px`);
    }

    if (mode === "floating" && !floatingRect) {
      const width = clamp(Math.floor(window.innerWidth * 0.56), minFloatingWidth, 760);
      const height = clamp(Math.floor(window.innerHeight * 0.78), minFloatingHeight, 760);
      setFloatingRect({
        left: window.innerWidth - width - 28,
        top: 18,
        width,
        height
      });
    }

    if (mode === "floating" && floatingRect) setFloatingRect(floatingRect);
    setOrbState("idle");
  }

  function restoreDisplayMode() {
    applyDisplayMode(previousDisplayMode === "mini" ? "fullscreen" : previousDisplayMode);
  }
  // VOICE CONTROLS
const voiceControls = $(".composer-tools");

if (voiceControls) {
  const voiceToggleButton = document.createElement("button");
  voiceToggleButton.type = "button";
  voiceToggleButton.className = "vision-button";
  voiceToggleButton.textContent = "🔊 Voice ON";
  voiceToggleButton.title = "Voice चालू या बंद करें";

  const replayButton = document.createElement("button");
  replayButton.type = "button";
  replayButton.className = "vision-button";
  replayButton.textContent = "↻ Replay";
  replayButton.title = "पिछला जवाब दोबारा सुनें";

  $(".ua-voice-controls").append(voiceToggleButton, replayButton);

  voiceToggleButton.addEventListener("click", () => {
    voiceEnabled = !voiceEnabled;

    voiceToggleButton.textContent =
      voiceEnabled ? "🔊 Voice ON" : "🔇 Voice OFF";

    if (!voiceEnabled) {
      window.speechSynthesis.cancel();
    } else if (lastSpokenText) {
      speakReply(lastSpokenText);
    } else {
      speakReply("UniAssist voice is now enabled.");
    }
  });

  replayButton.addEventListener("click", () => {
    if (lastSpokenText && voiceEnabled) {
      speakReply(lastSpokenText);
    }
  });

  const micButton = document.createElement("button");
  micButton.type = "button";
  micButton.className = "vision-button";
  micButton.textContent = "🎙️ बोलें";
  micButton.title = "आवाज़ से सवाल बोलें";

  const languageButton = document.createElement("button");
  languageButton.type = "button";
  languageButton.className = "vision-button";
  languageButton.textContent = "भाषा: HI";
  languageButton.title = "Hindi और English speech recognition बदलें";

  $(".ua-voice-controls").append(micButton, languageButton);

  micButton.addEventListener("click", () => {
    if (recognitionActive) {
      stopVoiceInput();
    } else {
      startVoiceInput();
    }
  });

  languageButton.addEventListener("click", () => {
    recognitionLanguage = recognitionLanguage === "hi-IN" ? "en-IN" : "hi-IN";
    languageButton.textContent =
      recognitionLanguage === "hi-IN" ? "भाषा: HI" : "भाषा: EN";
    if (recognitionActive) {
      stopVoiceInput();
      setTimeout(startVoiceInput, 150);
    }
  });
}
    $(".page-title").textContent = document.title || "Untitled Page";
  $(".page-host").textContent = location.hostname;

  const statusLabel = $(".ua-status");
  let backendStatusTimer = null;

  function sendBackendRequest(type, payload = {}) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { type, ...payload },
        (response) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          if (!response) {
            reject(new Error("Backend से कोई जवाब नहीं मिला।"));
            return;
          }
          if (response.error) {
            reject(new Error(response.error));
            return;
          }
          resolve(response);
        }
      );
    });
  }

  async function refreshBackendStatus() {
    if (!statusLabel) return;

    statusLabel.classList.remove("online", "offline", "warning");
    statusLabel.textContent = "● CHECKING...";

    try {
      const data = await sendBackendRequest("UNIASSIST_BACKEND_HEALTH");
      if (data.ok !== true) {
        throw new Error("Backend status was not ok.");
      }

      if (!data.aiConfigured) {
        statusLabel.classList.add("warning");
        statusLabel.textContent = "● AI KEY MISSING";
        return;
      }

      statusLabel.classList.add("online");
      statusLabel.textContent = "● AI CONNECTED";
    } catch (error) {
      statusLabel.classList.remove("online", "warning");
      statusLabel.classList.add("offline");
      statusLabel.textContent = "● AI OFFLINE";
    }
  }

  function watchBackendStatus(active) {
    clearInterval(backendStatusTimer);
    backendStatusTimer = null;

    if (!active) return;

    refreshBackendStatus();
    backendStatusTimer = setInterval(refreshBackendStatus, 20000);
  }

  function setOpen(open) {
    if (open) {
      applyDisplayMode(displayMode === "mini" ? previousDisplayMode : displayMode, false);
    }
    panel.hidden = !open;
    launcher.hidden = open;
    setOrbState(open ? "idle" : "idle");
    watchBackendStatus(open);

    if (open) {
      input.focus();
    } else {
      stopVoiceInput();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }
  }

  function toggle() {
    setOpen(panel.hidden);
  }

  window.__uniAssistToggle = toggle;

  launcher.addEventListener("click", () => {
    if (host.dataset.displayMode === "mini") {
      restoreDisplayMode();
    } else {
      toggle();
    }
  });

  $(".close-button").addEventListener("click", () => {
    setOpen(false);
  });

  $(".mini-button").addEventListener("click", () => applyDisplayMode("mini"));
  $(".side-button").addEventListener("click", () => applyDisplayMode("side-panel"));
  $(".floating-button").addEventListener("click", () => applyDisplayMode("floating"));
  $(".fullscreen-button").addEventListener("click", () => applyDisplayMode("fullscreen"));

  const sideResizeHandle = $(".ua-side-resize");
  sideResizeHandle.addEventListener("pointerdown", (event) => {
    if (host.dataset.displayMode !== "side-panel") return;
    event.preventDefault();

    const startX = event.clientX;
    const startWidth = sideWidth;

    function resizeSide(moveEvent) {
      sideWidth = clamp(startWidth + (startX - moveEvent.clientX), 320, Math.min(620, window.innerWidth - 40));
      host.style.setProperty("--ua-side-width", `${sideWidth}px`);
    }

    function stopSideResize() {
      window.removeEventListener("pointermove", resizeSide);
      window.removeEventListener("pointerup", stopSideResize);
    }

    window.addEventListener("pointermove", resizeSide);
    window.addEventListener("pointerup", stopSideResize);
  });

  const topbar = $(".ua-top");
  topbar.addEventListener("pointerdown", (event) => {
    if (host.dataset.displayMode !== "floating") return;
    if (event.target.closest("button")) return;
    event.preventDefault();

    if (!floatingRect) {
      setFloatingRect({
        left: window.innerWidth - 720,
        top: 18,
        width: 700,
        height: 700
      });
    }

    const startX = event.clientX;
    const startY = event.clientY;
    const startRect = { ...floatingRect };

    function drag(moveEvent) {
      setFloatingRect({
        ...startRect,
        left: startRect.left + moveEvent.clientX - startX,
        top: startRect.top + moveEvent.clientY - startY
      });
    }

    function stopDrag() {
      window.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerup", stopDrag);
    }

    window.addEventListener("pointermove", drag);
    window.addEventListener("pointerup", stopDrag);
  });

  shadow.querySelectorAll(".ua-float-resize").forEach((handle) => {
    handle.addEventListener("pointerdown", (event) => {
      if (host.dataset.displayMode !== "floating") return;
      event.preventDefault();

      if (!floatingRect) return;

      const direction = handle.dataset.resize;
      const startX = event.clientX;
      const startY = event.clientY;
      const startRect = { ...floatingRect };

      function resizeFloating(moveEvent) {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        let left = startRect.left;
        let top = startRect.top;
        let width = startRect.width;
        let height = startRect.height;

        if (direction.includes("e")) width = startRect.width + dx;
        if (direction.includes("s")) height = startRect.height + dy;
        if (direction.includes("w")) {
          width = startRect.width - dx;
          left = startRect.left + dx;
        }
        if (direction.includes("n")) {
          height = startRect.height - dy;
          top = startRect.top + dy;
        }

        setFloatingRect({ left, top, width, height });
      }

      function stopResize() {
        window.removeEventListener("pointermove", resizeFloating);
        window.removeEventListener("pointerup", stopResize);
      }

      window.addEventListener("pointermove", resizeFloating);
      window.addEventListener("pointerup", stopResize);
    });
  });

  window.addEventListener("resize", () => {
    if (host.dataset.displayMode === "floating" && floatingRect) {
      setFloatingRect(floatingRect);
    }
    if (host.dataset.displayMode === "side-panel") {
      sideWidth = clamp(sideWidth, 320, Math.min(620, window.innerWidth - 40));
      host.style.setProperty("--ua-side-width", `${sideWidth}px`);
    }
  });

  applyDisplayMode("fullscreen", false);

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

 // SAFE MARKDOWN FORMATTER
function renderFormattedMessage(container, rawText) {
  let text = String(rawText ?? "")
    .replace(/\\([*`_~])/g, "$1")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]{2,}(?=(?:[-*•]|\d+[.)])\s+)/g, "\n")
    .trim();

  container.replaceChildren();

  function addInlineContent(parent, value) {
    const pattern = /(\*\*|__)(.+?)\1|`([^`]+)`/g;
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(value)) !== null) {
      parent.appendChild(
        document.createTextNode(value.slice(lastIndex, match.index))
      );

      if (match[1]) {
        const strong = document.createElement("strong");
        strong.textContent = match[2];
        parent.appendChild(strong);
      } else if (match[3]) {
        const code = document.createElement("code");
        code.textContent = match[3];
        parent.appendChild(code);
      }

      lastIndex = pattern.lastIndex;
    }

    parent.appendChild(
      document.createTextNode(value.slice(lastIndex))
    );
  }

  let paragraphLines = [];
  let currentList = null;

  function flushParagraph() {
    if (!paragraphLines.length) return;

    const paragraph = document.createElement("p");
    paragraph.style.margin = "0 0 10px";
    addInlineContent(paragraph, paragraphLines.join(" "));
    container.appendChild(paragraph);
    paragraphLines = [];
  }

  function closeList() {
    currentList = null;
  }

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      closeList();
      continue;
    }

    const heading = line.match(/^#{1,3}\s+(.+)$/);
    const bullet = line.match(/^[-*•]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);

    if (heading) {
      flushParagraph();
      closeList();

      const element = document.createElement("h3");
      element.style.margin = "8px 0";
      addInlineContent(element, heading[1]);
      container.appendChild(element);
      continue;
    }

    if (bullet || numbered) {
      flushParagraph();

      const listType = bullet ? "UL" : "OL";

      if (!currentList || currentList.tagName !== listType) {
        closeList();
        currentList = document.createElement(listType.toLowerCase());
        currentList.style.paddingLeft = "22px";
        currentList.style.margin = "4px 0 10px";
        container.appendChild(currentList);
      }

      const item = document.createElement("li");
      item.style.marginBottom = "5px";

      addInlineContent(item, (bullet || numbered)[1]);
      currentList.appendChild(item);
      continue;
    }

    closeList();
    paragraphLines.push(line);
  }

  flushParagraph();
}

function addMessage(text, type) {
  const bubble = document.createElement("div");
  bubble.className = `message ${type}`;
  renderFormattedMessage(bubble, text);
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
  return bubble;
}

// UNIASSIST VOICE ENGINE
function cleanTextForSpeech(value) {
  return String(value || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/\\([*_~`#])/g, "$1")
    .replace(/^\s*#{1,6}\s*/gm, "")
    .replace(/^\s*>+\s*/gm, "")
    .replace(/^\s*(?:[-*+•]|\d+[.)])\s+/gm, "")
    .replace(/\*\*|__|[*_~`]/g, "")
    .replace(/^\s*\|?[\s:|-]+\|?\s*$/gm, "")
    .replace(/\|/g, ", ")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, ", ")
    .replace(/[ \t]+/g, " ")
    .replace(/\s+([,.!?])/g, "$1")
    .trim();
}

function speakReply(text) {
  lastSpokenText = cleanTextForSpeech(text);

  if (!voiceEnabled || !lastSpokenText) return;

  if (!("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined") {
    console.warn("Speech Synthesis is not supported in this browser.");
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(lastSpokenText);
  const hasHindi = /[\u0900-\u097F]/.test(lastSpokenText);
  utterance.lang = hasHindi ? "hi-IN" : "en-IN";
  utterance.rate = 1;
  utterance.pitch = 1;

  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(voice =>
    voice.lang.toLowerCase() === utterance.lang.toLowerCase()
  );

  if (preferredVoice) utterance.voice = preferredVoice;

  utterance.onerror = event => {
    console.warn("UniAssist voice error:", event.error);
  };

  window.speechSynthesis.speak(utterance);
}

// TWO-WAY VOICE INPUT
function setVoiceStatus(message) {
  const state = $(".ua-audio-state");
  if (state) state.textContent = message;
}

function stopVoiceInput() {
  setOrbState("idle");
  if (speechRecognition && recognitionActive) {
    try {
      speechRecognition.stop();
    } catch (error) {
      console.warn("UniAssist microphone stop:", error);
    }
  }
  recognitionActive = false;
  const micButton = $(".composer-tools button[title='आवाज़ से सवाल बोलें']");
  if (micButton) micButton.textContent = "🎙️ बोलें";
}

function startVoiceInput() {
  const Recognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!Recognition) {
    setOrbState("error");
    setVoiceStatus("⚠️ इस browser में speech-to-text उपलब्ध नहीं है। आप सवाल type कर सकते हैं।");
    addMessage(
      "आपके browser में voice input support नहीं मिला। कृपया text से सवाल भेजें।",
      "assistant"
    );
    return;
  }

  if (!window.isSecureContext && location.hostname !== "localhost") {
    setOrbState("error");
    setVoiceStatus("⚠️ Microphone के लिए secure context जरूरी है।");
    return;
  }

  if (recognitionActive) return;

  try {
    speechRecognition = new Recognition();
    speechRecognition.lang = recognitionLanguage;
    speechRecognition.continuous = false;
    speechRecognition.interimResults = true;
    speechRecognition.maxAlternatives = 1;
    recognitionBaseText = input.value.trim();
    let finalTranscript = "";

    speechRecognition.onstart = () => {
      recognitionActive = true;
      setOrbState("listening");
      const micButton = $(".composer-tools button[title='आवाज़ से सवाल बोलें']");
      if (micButton) micButton.textContent = "⏹️ रोकें";
      setVoiceStatus("🎙️ सुन रहा हूँ... बोलना पूरा होने पर रुक जाएगा।");
    };

    speechRecognition.onresult = (event) => {
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const part = event.results[i][0]?.transcript || "";
        if (event.results[i].isFinal) {
          finalTranscript += part + " ";
        } else {
          interimTranscript += part;
        }
      }

      const spokenText = [finalTranscript.trim(), interimTranscript.trim()]
        .filter(Boolean)
        .join(" ");
      input.value = [recognitionBaseText, spokenText]
        .filter(Boolean)
        .join(recognitionBaseText ? " " : "");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };

    speechRecognition.onerror = (event) => {
      setOrbState("error");
      const messages = {
        "not-allowed": "⚠️ Microphone permission allow करें।",
        "no-speech": "कोई आवाज़ सुनाई नहीं दी। फिर से कोशिश करें।",
        "audio-capture": "Microphone नहीं मिला।",
        "network": "Speech recognition network error।"
      };
      setVoiceStatus(messages[event.error] || `Voice input error: ${event.error}`);
    };

    speechRecognition.onend = () => {
      recognitionActive = false;
      setOrbState("idle");
      const micButton = $(".composer-tools button[title='आवाज़ से सवाल बोलें']");
      if (micButton) micButton.textContent = "🎙️ बोलें";
      if (input.value.trim()) {
        setVoiceStatus("✓ आपकी आवाज़ text में बदल गई। भेजने से पहले जाँच लें।");
      } else {
        setVoiceStatus("◉ Voice ready · Mic starts only when you press it");
      }
      speechRecognition = null;
      input.focus();
    };

    speechRecognition.start();
  } catch (error) {
    recognitionActive = false;
    setVoiceStatus("Microphone शुरू नहीं हो पाया: " + (error.message || "Unknown error"));
  }
}

// SMART CONVERSATION HISTORY


  // WEBSITE INFORMATION READER


function pageSummary() {
  const cleanText = (value, limit = 250) =>
    String(value || "").replace(/\s+/g, " ").trim().slice(0, limit);

  function isVisible(el) {
    if (!el || host.contains(el) || !el.isConnected) return false;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();

    return style.display !== "none" &&
      style.visibility !== "hidden" &&
      Number(style.opacity) !== 0 &&
      rect.width > 0 && rect.height > 0;
  }

  const root =
    document.querySelector("main, [role='main'], article") ||
    document.body;

  const headings = [...root.querySelectorAll("h1,h2,h3,h4")]
    .filter(isVisible)
    .map(el => ({
      level: el.tagName.toLowerCase(),
      text: cleanText(el.innerText, 160)
    }))
    .filter(x => x.text)
    .slice(0, 25);

  const sections = [...root.querySelectorAll("section, [role='region'], nav, aside")]
    .filter(isVisible)
    .map((el, index) => ({
      id: index + 1,
      type: el.tagName.toLowerCase(),
      label: cleanText(
        el.getAttribute("aria-label") ||
        el.querySelector("h1,h2,h3")?.innerText ||
        el.getAttribute("role"),
        120
      ),
      summary: cleanText(el.innerText, 350)
    }))
    .filter(x => x.summary)
    .slice(0, 20);

  const scannedElements = scanPageElements();
  const elements = scannedElements.map((item) => ({
    id: item.id,
    category: item.category,
    role: item.role,
    label: item.label,
    tag: item.tag,
    type: item.type,
    name: item.name,
    required: item.required,
    disabled: item.disabled,
    checked: item.checked,
    options: item.options,
    formId: item.formId,
    section: item.section,
    destination: item.destination,
    href: item.href,
    expanded: item.expanded,
    visible: item.visible,
    duplicate: item.duplicate,
    duplicateCount: item.duplicateCount,
    fingerprint: item.fingerprint
  }));

  const links = [...root.querySelectorAll("a[href]")]
    .filter(isVisible)
    .map(el => ({
      text: cleanText(el.innerText || el.getAttribute("aria-label"), 100),
      url: (() => {
        try {
          const u = new URL(el.href);
          return u.origin === location.origin
            ? u.pathname || "/"
            : u.origin;
        } catch {
          return "";
        }
      })()
    }))
    .filter(x => x.text || x.url)
    .slice(0, 30);

  const forms = [...root.querySelectorAll("form")]
    .filter(isVisible)
    .slice(0, 15)
    .map((form, index) => ({
      id: `F${index + 1}`,
      domId: cleanText(form.id, 80),
      name: cleanText(form.getAttribute("name"), 80),
      accessibleName: cleanText(
        form.getAttribute("aria-label") ||
        form.querySelector("h1,h2,h3")?.innerText ||
        form.id,
        120
      ),
      method: cleanText(form.getAttribute("method"), 20).toLowerCase(),
      fieldIds: scannedElements
        .filter((item) => item.element.closest("form") === form)
        .map((item) => item.id)
    }));

  return {
    version: "4.0",
    title: document.title || "Untitled Page",
    url: location.origin + location.pathname,
    website: location.hostname,
    pageType: headings[0]?.text || "General Webpage",
    headings,
    sections,
    elements,
    links,
    forms,
    pageText: cleanText(root.innerText, 5000),
    note: "Read-only scan. Passwords and user-entered form values are not collected."

}
 }  // SMART ELEMENT SCANNER
  // READ-ONLY: यह वेबसाइट के buttons को खुद click नहीं करता।

  // SMART ELEMENT DETECTION 2.0

  let elementSnapshot = null;
  let elementSnapshotTime = 0;
  let elementScanLastResult = null;
  let elementBaseline = null;
  let baselineLoadPromise = null;
  const removedCandidateCounts = new Map();

  function elementBaselineKey() {
    return `uniassist-element-baseline:${location.origin}${location.pathname}`;
  }

  function loadElementBaseline() {
    if (baselineLoadPromise) return baselineLoadPromise;
    baselineLoadPromise = new Promise((resolve) => {
      if (!chrome?.storage?.local) {
        resolve(null);
        return;
      }
      chrome.storage.local.get([elementBaselineKey()], (stored) => {
        if (chrome.runtime.lastError) {
          resolve(null);
          return;
        }
        const snapshot = stored?.[elementBaselineKey()] || null;
        if (snapshot?.complete === true &&
            Array.isArray(snapshot.elements) &&
            snapshot.elements.length <= window.UniAssistElementIntelligence.MAX_BASELINE_ELEMENTS) {
          elementBaseline = snapshot;
        }
        resolve(elementBaseline);
      });
    });
    return baselineLoadPromise;
  }

  function storeElementBaseline(snapshot) {
    if (!snapshot?.complete || !chrome?.storage?.local) return;
    const bounded = window.UniAssistElementIntelligence.sanitizeSnapshot(snapshot);
    if (!bounded.complete || bounded.elements.length > window.UniAssistElementIntelligence.MAX_BASELINE_ELEMENTS) return;
    elementBaseline = bounded;
    chrome.storage.local.set({
      [elementBaselineKey()]: bounded
    });
  }

  async function recordSuccessfulElementScan() {
    if (!elementScanLastResult?.complete) return null;

    const elements = elementScanLastResult.elements || [];
    if (elements.length > window.UniAssistElementIntelligence.MAX_BASELINE_ELEMENTS) {
      elementScanLastResult = {
        complete: false,
        incompleteReason: `Large page has ${elements.length} elements; baseline comparison was skipped to keep storage bounded.`,
        elements
      };
      return null;
    }

    await loadElementBaseline();
    const currentSnapshot = window.UniAssistElementIntelligence.sanitizeSnapshot(elementScanLastResult);
    const previousSnapshot = elementBaseline;

    if (!previousSnapshot) {
      storeElementBaseline(currentSnapshot);
      const statuses = new Map(
        currentSnapshot.elements.map(item => [item.fingerprint, "NEW"])
      );
      return {
        status: "BASELINE_CREATED",
        newItems: currentSnapshot.elements,
        removedItems: [],
        changedItems: [],
        unchangedItems: [],
        statuses
      };
    }

    const comparison = window.UniAssistElementIntelligence.compareSnapshots(
      previousSnapshot,
      currentSnapshot
    );
    const confirmedRemoved = [];
    const previousFingerprints = new Set((previousSnapshot.elements || []).map(item => item.fingerprint));
    const currentFingerprints = new Set(currentSnapshot.elements.map(item => item.fingerprint));

    for (const removed of comparison.removedItems) {
      if (!previousFingerprints.has(removed.fingerprint)) continue;
      if (currentFingerprints.has(removed.fingerprint)) continue;
      const count = (removedCandidateCounts.get(removed.fingerprint) || 0) + 1;
      removedCandidateCounts.set(removed.fingerprint, count);
      if (count >= 2) confirmedRemoved.push(removed);
    }

    for (const key of [...removedCandidateCounts.keys()]) {
      if (!previousFingerprints.has(key) || currentFingerprints.has(key)) {
        removedCandidateCounts.delete(key);
      }
    }

    const nextByFingerprint = new Map(
      (previousSnapshot.elements || []).map(item => [item.fingerprint, item])
    );
    for (const item of currentSnapshot.elements) {
      nextByFingerprint.set(item.fingerprint, item);
    }
    for (const removed of confirmedRemoved) {
      nextByFingerprint.delete(removed.fingerprint);
    }

    storeElementBaseline({
      complete: true,
      incompleteReason: "",
      elements: [...nextByFingerprint.values()]
    });

    const statuses = new Map();
    comparison.newItems.forEach(item => statuses.set(item.fingerprint, "NEW"));
    comparison.changedItems.forEach(item => statuses.set(item.fingerprint, "CHANGED"));
    comparison.unchangedItems.forEach(item => statuses.set(item.fingerprint, "UNCHANGED"));
    confirmedRemoved.forEach(item => statuses.set(item.fingerprint, "REMOVED"));

    return {
      status: "COMPLETE",
      newItems: comparison.newItems,
      removedItems: confirmedRemoved,
      changedItems: comparison.changedItems,
      unchangedItems: comparison.unchangedItems,
      statuses
    };
  }

  function scanPageElements(force = false) {
    const now = Date.now();
    if (!force && elementSnapshot && now - elementSnapshotTime < 350) {
      return elementSnapshot;
    }
    try {
      const result = window.UniAssistElementIntelligence.scanPageElements(document, host);
      elementSnapshot = result.elements;
      elementSnapshotTime = now;
      elementScanLastResult = result.elements.length > window.UniAssistElementIntelligence.MAX_BASELINE_ELEMENTS
        ? {
            complete: true,
            incompleteReason: "",
            elements: result.elements
          }
        : result;
      return elementSnapshot;
    } catch (error) {
      elementScanLastResult = {
        complete: false,
        incompleteReason: error.message || "Scan failed",
        elements: []
      };
      return elementSnapshot || [];
    }
  }

  let elementMutationTimer = null;
  const elementMutationObserver = new MutationObserver((mutations) => {
    if (!mutations.some((mutation) => {
      if (mutation.target?.closest?.("#uniassist-host")) return false;
      if (mutation.type === "attributes") {
        return ["aria-label", "aria-labelledby", "title", "placeholder", "disabled",
          "aria-disabled", "hidden", "role", "type", "aria-expanded", "href"].includes(
            mutation.attributeName
          );
      }
      if (mutation.type === "childList") {
        return [...mutation.addedNodes, ...mutation.removedNodes].some((node) =>
          node.nodeType === 1 || node.nodeType === 3
        );
      }
      return false;
    })) return;

    clearTimeout(elementMutationTimer);
    elementMutationTimer = setTimeout(() => {
      elementSnapshot = null;
      elementSnapshotTime = 0;
      const scan = scanPageElements(true);
      if (elementScanLastResult?.complete) {
        void recordSuccessfulElementScan();
      } else {
        void scan;
      }
    }, 500);
  });

  elementMutationObserver.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      "aria-label",
      "aria-labelledby",
      "title",
      "placeholder",
      "disabled",
      "aria-disabled",
      "hidden",
      "role",
      "type"
    ]
  });


  // DISPLAY SCAN RESULTS

  async function showScanResults() {
    scanPageElements(true);
    const elements = elementScanLastResult?.elements || elementSnapshot || [];
    const container = $(".messages");

    if (!container) return;

    if (!elementScanLastResult?.complete) {
      const failedBox = document.createElement("div");
      failedBox.className = "scan-results";
      const failed = document.createElement("p");
      failed.textContent =
        `Scan incomplete: ${elementScanLastResult?.incompleteReason || "Unable to complete DOM scan."} No baseline was changed.`;
      failedBox.appendChild(failed);
      container.appendChild(failedBox);
      container.scrollTop = container.scrollHeight;
      return;
    }

    if (elements.length > window.UniAssistElementIntelligence.MAX_BASELINE_ELEMENTS) {
      elementScanLastResult.complete = false;
      elementScanLastResult.incompleteReason =
        `Large page has ${elements.length} elements; baseline comparison was skipped to keep storage bounded.`;
    }

    const comparison = await recordSuccessfulElementScan();
    const statuses = comparison?.statuses || new Map();
    const removedItems = comparison?.removedItems || [];

    const groups = {
      Buttons: [],
      Links: [],
      Inputs: [],
      Textareas: [],
      Selects: [],
      Checkboxes: [],
      Radio: [],
      Switches: [],
      Tabs: [],
      "Menu Items": []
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
    heading.textContent = elementScanLastResult.complete
      ? `🔎 ${elements.length} interactive elements मिले`
      : `🔎 ${elements.length} interactive elements मिले · तुलना नहीं हुई`;

    resultBox.appendChild(heading);

    if (!elementScanLastResult.complete) {
      const limitNote = document.createElement("p");
      limitNote.textContent = elementScanLastResult.incompleteReason;
      resultBox.appendChild(limitNote);
    }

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
        const status = statuses.get(item.fingerprint) || "UNCHANGED";
        name.textContent = `${item.id} · ${item.label} · ${status}${item.duplicate ? " · DUPLICATE" : ""}`;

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

    if (removedItems.length) {
      const removedSection = document.createElement("div");
      removedSection.className = "scan-category";
      const removedTitle = document.createElement("div");
      removedTitle.className = "scan-category-title";
      removedTitle.textContent = `REMOVED (${removedItems.length})`;
      removedSection.appendChild(removedTitle);
      removedItems.forEach((item) => {
        const removed = document.createElement("div");
        removed.className = "scan-result-button";
        removed.textContent = `${item.label} · REMOVED`;
        removedSection.appendChild(removed);
      });
      resultBox.appendChild(removedSection);
    }

    container.appendChild(resultBox);
    container.scrollTop = container.scrollHeight;
  }



  // SMART CHAT + TASK PLANNER
async function submitQuestion(value) {
  const question = String(value || "").trim();
  if (!question || sendButton.disabled) return;

  setOrbState("thinking");
  welcome.hidden = true;
  addMessage(question, "user");
  input.value = "";
  sendButton.disabled = true;

  // Explicit user-requested actions go to the task planner.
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
    const requestBody = isTask
      ? {
          task: question,
          pageContext: JSON.stringify(pageSummary())
        }
      : {
          message: question,
          pageContext: JSON.stringify(pageSummary()),
          history: conversationHistory.slice(-10)
        };

    const data = await sendBackendRequest(
      isTask ? "UNIASSIST_BACKEND_PLAN" : "UNIASSIST_BACKEND_CHAT",
      { body: requestBody }
    );

    if (isTask) {
      const planText = "📋 Task Plan:\n\n" +
        (data.plan || "Plan नहीं मिला।");
      renderFormattedMessage(loading, planText);
      speakReply(planText);
      setOrbState("happy");
    } else {
      const reply = data.reply || "मुझे कोई जवाब नहीं मिला।";
      renderFormattedMessage(loading, reply);
      speakReply(reply);
      setOrbState("happy");

      conversationHistory.push(
        { role: "user", content: question },
        { role: "assistant", content: reply }
      );
      conversationHistory = conversationHistory.slice(-10);
    }
  } catch (error) {
    console.error("UniAssist error:", error);
    setOrbState("error");
    loading.textContent =
      "माफ़ कीजिए, AI से कनेक्शन नहीं हो पाया। कृपया Backend चालू है या नहीं, जाँचें।";
  } finally {
    sendButton.disabled = false;
    input.focus();
  }
}

// SCREENSHOT VISION

  async function analyzeScreenshot() {
    if (visionButton.disabled || sendButton.disabled) return;

    const approved = window.confirm(
      "UniAssist browser tab का screenshot लेकर Groq AI को भेजेगा।\n\nकृपया passwords और private जानकारी वाली स्क्रीन capture न करें।\n\nक्या आप आगे बढ़ना चाहते हैं?"
    );

    if (!approved) return;

    const question = input.value.trim() ||
      "इस स्क्रीन पर क्या दिखाई दे रहा है? इसे सरल भाषा में समझाओ और जरूरी buttons या options बताओ।";

    setOrbState("thinking");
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

      const analysis =
  result?.analysis || "AI से कोई जवाब नहीं मिला।";

renderFormattedMessage(loading, analysis);
speakReply(analysis);
setOrbState("happy");
    } catch (error) {
      console.error("UniAssist Screenshot Vision error:", error);
      setOrbState("error");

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
  scanButton.addEventListener("click", () => {
    setOrbState("thinking");
    void showScanResults();
    setTimeout(() => setOrbState("happy"), 350);
  });

  $(".composer").addEventListener("submit", (event) => {
    event.preventDefault();
    submitQuestion(input.value);
  });

  shadow.querySelectorAll(".suggestion").forEach(button => {
    button.addEventListener("click", () => {
      submitQuestion(button.dataset.prompt);
    });
  });

  function handleSpaNavigation() {
    baselineLoadPromise = null;
    elementBaseline = null;
    removedCandidateCounts.clear();
    elementSnapshot = null;
    elementSnapshotTime = 0;
    clearTimeout(elementMutationTimer);
    elementMutationTimer = setTimeout(() => {
      scanPageElements(true);
      if (elementScanLastResult?.complete) {
        void recordSuccessfulElementScan();
      }
    }, 500);
  }

  window.addEventListener("popstate", handleSpaNavigation);
  window.addEventListener("hashchange", handleSpaNavigation);

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitQuestion(input.value);
    }
  });

  window.addEventListener("pagehide", () => {
    stopVoiceInput();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    clearInterval(backendStatusTimer);
    clearTimeout(elementMutationTimer);
    elementMutationObserver.disconnect();
    observer.disconnect();
  }, { once: true });

})();