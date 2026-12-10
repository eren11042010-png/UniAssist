import { Link } from "react-router-dom";
import HelpTip from "../components/HelpTip";

const platforms = [
  {
    name: "Android",
    note: "PWA installation",
    steps: ["Open UniAssist in Chrome over HTTPS.", "Open Chrome menu.", "Choose Add to Home screen or Install app.", "Open it from the home screen."]
  },
  {
    name: "Windows",
    note: "PWA or Chrome extension",
    steps: ["Open the website in Chrome or Edge.", "For PWA, use the browser install menu.", "For extension, enable Developer mode in chrome://extensions.", "Choose Load unpacked and select the extension folder."]
  },
  {
    name: "Browser / PWA",
    note: "Desktop and mobile",
    steps: ["Open the deployed HTTPS UniAssist URL.", "Sign in only if you want shared profile preferences.", "Configure an AI provider and optional personal key.", "Open Assistant and choose Chat, Plan or Screenshot."]
  },
  {
    name: "Chrome Extension",
    note: "Developer testing",
    steps: ["Open chrome://extensions.", "Enable Developer mode.", "Choose Load unpacked.", "Open a regular HTTP or HTTPS page and activate UniAssist."]
  }
];

export default function GettingStartedPage() {
  return (
    <main className="getting-started-page">
      <section className="getting-started-head">
        <div className="eyebrow"><span /> GETTING STARTED</div>
        <h1>Set up UniAssist on your device.</h1>
        <p>Choose the platform you use. Browser actions remain approval-only and require review.</p>
        <HelpTip label="Setup help">
          API keys belong only to you. Do not send them to support or paste them into public chat.
        </HelpTip>
      </section>

      <section className="platform-grid">
        {platforms.map((platform) => (
          <article className="platform-card" key={platform.name}>
            <span>{platform.note}</span>
            <h2>{platform.name}</h2>
            <ol>
              {platform.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </article>
        ))}
      </section>

      <section className="getting-started-actions">
        <Link className="button button-primary" to="/onboarding">Start guided setup</Link>
        <Link className="button button-secondary" to="/tutorial">Replay tutorial</Link>
        <Link className="button button-secondary" to="/help">Open Help Center</Link>
      </section>
    </main>
  );
}
