import { Link } from "react-router-dom";

export default function WelcomePage() {
  return (
    <main className="welcome-page">
      <section className="welcome-card">
        <div className="welcome-orb" aria-label="UniAssist">
          <span>✦</span>
        </div>
        <div className="eyebrow"><span /> FIRST-TIME SETUP</div>
        <h1>Meet UniAssist.</h1>
        <p className="welcome-intro">
          A private, practical AI assistant that understands questions, plans tasks,
          reads screenshots and helps you use websites more easily.
        </p>
        <div className="welcome-actions">
          <Link className="button button-primary" to="/onboarding">Get started <span>→</span></Link>
          <Link className="button button-secondary" to="/login">Sign in</Link>
          <Link className="button button-secondary" to="/signup">Create account</Link>
        </div>
        <div className="welcome-features">
          <article><strong>Chat</strong><span>Ask clear questions</span></article>
          <article><strong>Plan</strong><span>Break work into steps</span></article>
          <article><strong>Vision</strong><span>Understand screenshots</span></article>
        </div>
        <Link className="welcome-help" to="/help">I want to explore the Help Center</Link>
      </section>
    </main>
  );
}
