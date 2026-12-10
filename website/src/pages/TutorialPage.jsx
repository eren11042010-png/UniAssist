import { useState } from "react";
import { Link } from "react-router-dom";
import { completeOnboarding, saveOnboardingProgress } from "../lib/onboarding";

const lessons = [
  {
    title: "AI Chat",
    eyebrow: "CONVERSATION",
    example: "Explain this page in simple language.",
    text: "Ask a question in plain language. UniAssist uses chat context and the page context you provide.",
    result: "A clear, direct answer in your language."
  },
  {
    title: "Smart Planning",
    eyebrow: "TASKS",
    example: "Plan my first university application step.",
    text: "Describe a goal and UniAssist can turn it into practical steps.",
    result: "A structured plan with missing information and approval needs."
  },
  {
    title: "Screenshot Analysis",
    eyebrow: "VISION",
    example: "What is visible in this screenshot?",
    text: "Attach an image and ask only about what is actually visible.",
    result: "A visible-only explanation. Screenshots are not live screen access."
  },
  {
    title: "Website Understanding",
    eyebrow: "PAGE CONTEXT",
    example: "What buttons and forms are on this page?",
    text: "The Chrome extension scans readable page elements and sends metadata to the assistant.",
    result: "Help locating relevant controls without executing actions automatically."
  },
  {
    title: "Chrome Extension",
    eyebrow: "WINDOWS",
    example: "Install UniAssist on Chrome.",
    text: "Open chrome://extensions, enable Developer mode, and select Load unpacked.",
    result: "The extension opens from the toolbar and works on supported regular pages.",
    comingSoon: true
  }
];

export default function TutorialPage() {
  const [index, setIndex] = useState(0);
  const lesson = lessons[index];

  function finish() {
    completeOnboarding();
  }

  return (
    <main className="tutorial-page">
      <section className="tutorial-card">
        <header className="tutorial-header">
          <Link className="brand" to="/"><span className="brand-mark"><span>✦</span></span><span>UNIASSIST</span></Link>
          <button type="button" className="onboarding-skip" onClick={() => saveOnboardingProgress({ completed: true })}>Close</button>
        </header>
        <div className="tutorial-progress">
          {lessons.map((item, itemIndex) => (
            <button
              type="button"
              key={item.title}
              className={itemIndex <= index ? "active" : ""}
              onClick={() => setIndex(itemIndex)}
              aria-label={`Open lesson ${itemIndex + 1}: ${item.title}`}
            />
          ))}
        </div>
        <div className="tutorial-content">
          <div className="eyebrow"><span /> LESSON {index + 1} OF {lessons.length}</div>
          <h1>{lesson.title}</h1>
          <p className="tutorial-eyebrow">{lesson.eyebrow}</p>
          <p className="tutorial-text">{lesson.text}</p>
          {lesson.comingSoon && (
            <div className="coming-soon-note">Chrome Web Store publishing is coming soon. Unpacked installation is available for developer testing.</div>
          )}
          <div className="tutorial-example">
            <span>TRY THIS</span>
            <strong>{lesson.example}</strong>
            <p>{lesson.result}</p>
          </div>
        </div>
        <footer className="tutorial-footer">
          <button type="button" className="button button-secondary" onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0}>
            Back
          </button>
          {index < lessons.length - 1 ? (
            <button type="button" className="button button-primary" onClick={() => setIndex(index + 1)}>Next</button>
          ) : (
            <Link className="button button-primary" to="/assistant" onClick={finish}>Start using UniAssist</Link>
          )}
        </footer>
      </section>
    </main>
  );
}
