import { useState } from "react";
import AppHeader from "./AppHeader";

export default function ChatScreen() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      text: "Namaste! Main UniAssist hoon. Aaj main aapki kaise madad kar sakta hoon?"
    }
  ]);

  function sendMessage(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;

    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "user", text },
      {
        id: Date.now() + 1,
        role: "assistant",
        text: "AI connection abhi Phase 1 mein enable nahi hai. Aapka message interface mein ready hai."
      }
    ]);
    setMessage("");
  }

  return (
    <section className="screen chat-screen" aria-label="Chat with UniAssist">
      <AppHeader
        eyebrow="UNIASSIST"
        title="Ask anything"
        action={
          <button className="round-icon-button" type="button" aria-label="Start a new chat">
            +
          </button>
        }
      />

      <div className="chat-status" role="status">
        <span />
        Ready for your question
      </div>

      <div className="suggestion-row" aria-label="Suggested prompts">
        <button type="button" onClick={() => setMessage("Explain this task")}>Explain a task</button>
        <button type="button" onClick={() => setMessage("Help me plan my day")}>Plan my day</button>
      </div>

      <div className="message-list" aria-live="polite">
        {messages.map((item) => (
          <article
            className={item.role === "user" ? "message-bubble user" : "message-bubble assistant"}
            key={item.id}
          >
            {item.role === "assistant" && <span className="message-avatar">✦</span>}
            <p>{item.text}</p>
          </article>
        ))}
      </div>

      <form className="composer" onSubmit={sendMessage}>
        <button className="attach-button" type="button" aria-label="Add attachment">
          +
        </button>
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Message UniAssist"
          aria-label="Message UniAssist"
        />
        <button className="send-button" type="submit" disabled={!message.trim()} aria-label="Send message">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m5 12 14-7-4.5 14-3.2-5.2L5 12Z" />
          </svg>
        </button>
      </form>
    </section>
  );
}
