const button = document.getElementById("open");
const status = document.getElementById("status");

button.addEventListener("click", async () => {
  button.disabled = true;
  status.textContent = "UniAssist शुरू हो रहा है...";

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab || !tab.id || !/^https?:/.test(tab.url || "")) {
      throw new Error(
        "यह Chrome का सामान्य वेबसाइट पेज नहीं है। किसी https:// वेबसाइट पर जाएँ।"
      );
    }

    // Only content.js is injected. The 3D VRM viewer is no longer loaded.
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["scanner-v2.js", "content.js"]
    });

    status.textContent =
      "UniAssist इस पेज पर जोड़ दिया गया। अब पेज के नीचे-दाएँ कोने में ✦ देखें।";

    setTimeout(() => window.close(), 1100);

  } catch (error) {
    status.textContent =
      "शुरू नहीं हो पाया: " + (error.message || String(error));
    button.disabled = false;
  }
});
