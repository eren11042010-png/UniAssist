import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getProviderApiKey, getProviderPreferences } from "../lib/providerSettings";
import { sendChatRequest, sendPlanRequest, sendVisionRequest } from "../lib/uniassistApi";

export default function AssistantPage() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Namaste! Ask a question, request a plan, or attach a screenshot for visible-only analysis."
    }
  ]);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("chat");
  const [screenshot, setScreenshot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastSubmitted, setLastSubmitted] = useState("");
  const fileInputRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    function handleOrientation() {
      if (window.innerHeight > window.innerWidth) setSidebarOpen(false);
    }
    window.addEventListener("resize", handleOrientation);
    return () => window.removeEventListener("resize", handleOrientation);
  }, []);

  async function submit(event, submittedOverride) {
    event.preventDefault();
    const text = typeof submittedOverride === "string"
      ? submittedOverride.trim()
      : message.trim();
    if (!text && mode !== "vision") return;
    if (mode === "vision" && !screenshot) {
      setError("Attach an image before asking a vision question.");
      return;
    }

    setLoading(true);
    setError("");
    setLastSubmitted(text || "Analyze this screenshot");
    setMessages(current => [...current, { role: "user", content: text || "Analyze this screenshot" }]);
    setMessage("");

    try {
      const preferences = getProviderPreferences();
      const apiKey = getProviderApiKey(preferences.provider);
      const body = {
        message: text || "Explain what is visible in this screenshot.",
        provider: preferences.provider,
        model: preferences.model,
        ...(apiKey ? { apiKey } : {})
      };
      let result;
      if (mode === "plan") {
        result = await sendPlanRequest({ ...body, task: text }, undefined);
      } else if (mode === "vision") {
        result = await sendVisionRequest({
          ...body,
          question: text || "Explain what is visible in this screenshot.",
          imageData: screenshot
        }, undefined);
      } else {
        result = await sendChatRequest({
          ...body,
          conversationContext: messages
            .filter(item => item.role === "user" || item.role === "assistant")
            .slice(-10)
            .map(item => ({ role: item.role, content: item.content }))
        }, undefined);
      }
      const reply =
        result.reply ||
        result.plan ||
        result.analysis ||
        result.message ||
        "No response was returned.";
      setMessages(current => [...current, { role: "assistant", content: String(reply) }]);
    } catch (requestError) {
      setError(requestError?.message || "The UniAssist request failed.");
    } finally {
      setLoading(false);
    }
  }

  async function retryRequest() {
    if (!lastSubmitted || loading) return;
    await submit({ preventDefault: () => {} }, lastSubmitted);
  }

  function readScreenshot(file) {
    setError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPEG, PNG or WebP screenshot.");
      return;
    }
    if (file.size > 7 * 1024 * 1024) {
      setError("The screenshot is larger than 7 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setScreenshot(String(reader.result || ""));
    reader.onerror = () => setError("The screenshot could not be read.");
    reader.readAsDataURL(file);
  }

  return (
    <main className="pwa-shell assistant-shell">
      <section className="assistant-page-head">
        <div>
          <div className="eyebrow"><span /> UNIASSIST BRAIN</div>
          <h1>Ask. Understand. Plan.</h1>
        </div>
        <div className="assistant-head-actions">
          <button
            type="button"
            className="assistant-panel-toggle"
            onClick={() => setSidebarOpen(value => !value)}
            aria-expanded={sidebarOpen}
          >
            Options
          </button>
          <Link className="button button-secondary" to="/settings">Provider settings</Link>
        </div>
      </section>

      <section className="assistant-layout">
        <aside className={sidebarOpen ? "assistant-sidebar open" : "assistant-sidebar"}>
          <span className="dashboard-label">MODE</span>
          <div className="assistant-modes" role="group" aria-label="Assistant mode">
            {[
              ["chat", "Chat"],
              ["plan", "Plan"],
              ["vision", "Screenshot"]
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={mode === value ? "active" : ""}
                onClick={() => setMode(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="assistant-status">
            <span>Browser actions</span>
            <strong>Approval-only planning</strong>
          </div>
          {mode === "vision" && (
            <div className="screenshot-panel">
              <span>Screenshot context</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={event => readScreenshot(event.target.files?.[0])}
              />
              {screenshot && <p role="status">Screenshot attached</p>}
              {screenshot && (
                <img src={screenshot} alt="Attached screenshot preview" />
              )}
            </div>
          )}
        </aside>

        <section className="assistant-chat-card">
          <div className="assistant-messages" aria-live="polite">
            {messages.map((item, index) => (
              <article className={`assistant-message ${item.role}`} key={`${item.role}-${index}`}>
                <span>{item.role === "user" ? "You" : "UniAssist"}</span>
                <p>{item.content}</p>
              </article>
            ))}
            {loading && (
              <article className="assistant-message assistant" role="status">
                <span>UniAssist</span>
                <p>Thinking...</p>
              </article>
            )}
          </div>
          {error && (
            <div className="assistant-error" role="alert">
              <strong>Request failed</strong>
              <p>{error}</p>
              <button type="button" onClick={retryRequest}>Retry</button>
            </div>
          )}
          <form className="assistant-composer" onSubmit={submit}>
            <textarea
              value={message}
              onChange={event => setMessage(event.target.value)}
              placeholder={mode === "vision" ? "Ask about the attached screenshot..." : "Ask UniAssist..."}
              rows="3"
            />
            <button className="button button-primary" type="submit" disabled={loading}>
              {loading ? "Please wait..." : "Send"}
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}
