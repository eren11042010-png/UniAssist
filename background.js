
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (
    message?.type === "UNIASSIST_BACKEND_HEALTH" ||
    message?.type === "UNIASSIST_BACKEND_CHAT" ||
    message?.type === "UNIASSIST_BACKEND_PLAN"
  ) {
    (async () => {
      try {
        const isHealth = message.type === "UNIASSIST_BACKEND_HEALTH";
        const isPlan = message.type === "UNIASSIST_BACKEND_PLAN";
        const endpoint = isHealth
          ? "http://127.0.0.1:3000/health"
          : isPlan
            ? "http://127.0.0.1:3000/plan"
            : "http://127.0.0.1:3000/chat";

        const response = await fetch(endpoint, {
          method: isHealth ? "GET" : "POST",
          headers: isHealth ? undefined : { "Content-Type": "application/json" },
          body: isHealth ? undefined : JSON.stringify(message.body || {})
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.error || `Backend error: ${response.status}`);
        }

        sendResponse(data);
      } catch (error) {
        sendResponse({
          error: error.message || "Backend से connection नहीं हो पाया।"
        });
      }
    })();

    return true;
  }

  // STEP A: Capture the visible browser tab
  if (message?.type === "UNIASSIST_CAPTURE_SCREEN") {

    if (!sender.tab?.id || typeof sender.tab.windowId !== "number") {
      sendResponse({ error: "Active browser tab नहीं मिला।" });
      return;
    }

    chrome.tabs.captureVisibleTab(
      sender.tab.windowId,
      { format: "jpeg", quality: 65 },
      (dataUrl) => {
        if (chrome.runtime.lastError) {
          sendResponse({ error: chrome.runtime.lastError.message });
          return;
        }

        if (!dataUrl) {
          sendResponse({ error: "Screenshot capture नहीं हुआ।" });
          return;
        }

        sendResponse({ imageData: dataUrl });
      }
    );

    return true;
  }

  // STEP B: Send screenshot to the local AI backend
  if (message?.type === "UNIASSIST_ANALYZE_IMAGE") {

    if (!sender.tab?.id) {
      sendResponse({ error: "Request किसी active tab से नहीं आया।" });
      return;
    }

    const { imageData, question } = message;

    if (
      typeof imageData !== "string" ||
      !/^data:image\/(jpeg|png|webp);base64,/i.test(imageData)
    ) {
      sendResponse({ error: "Screenshot image का format सही नहीं है।" });
      return;
    }

    if (imageData.length > 7 * 1024 * 1024) {
      sendResponse({ error: "Screenshot बहुत बड़ा है।" });
      return;
    }

    (async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:3000/vision",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              question: typeof question === "string"
                ? question.slice(0, 1500)
                : "इस स्क्रीन को समझाओ।",
              imageData
            })
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.error || `Backend error: ${response.status}`
          );
        }

        sendResponse({
          analysis: data.analysis || "AI से कोई जवाब नहीं मिला।"
        });

      } catch (error) {
        console.error("UniAssist Vision error:", error);

        sendResponse({
          error: error.message || "Backend से connection नहीं हो पाया।"
        });
      }
    })();

    return true;
  }
});
