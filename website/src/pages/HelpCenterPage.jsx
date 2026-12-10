import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import HelpTip from "../components/HelpTip";

const articles = [
  {
    category: "Getting Started",
    title: "Set up UniAssist",
    text: "Choose a provider, add a personal API key, test the connection and open the assistant.",
    link: "/onboarding"
  },
  {
    category: "Getting Started",
    title: "Install the PWA",
    text: "Open UniAssist in Chrome or Edge on HTTPS, open the browser menu and choose Install app or Add to Home screen.",
    link: "/getting-started"
  },
  {
    category: "Platforms",
    title: "Install on Android",
    text: "Android support is available as a PWA. Open the HTTPS website in Chrome, then use Add to Home screen.",
    link: "/getting-started"
  },
  {
    category: "Platforms",
    title: "Use on Windows",
    text: "Use the PWA in Chrome or Edge, or load the unpacked Chrome extension for supported regular websites.",
    link: "/getting-started"
  },
  {
    category: "Features",
    title: "Use AI Chat",
    text: "Select Chat mode and ask a direct question. Provider keys are configured through Provider Settings.",
    link: "/assistant"
  },
  {
    category: "Features",
    title: "Create a Smart Plan",
    text: "Select Plan mode and describe a goal. UniAssist explains missing details and approval needs.",
    link: "/assistant"
  },
  {
    category: "Features",
    title: "Analyze a screenshot",
    text: "Select Screenshot mode, attach JPEG, PNG or WebP, and ask only about visible information.",
    link: "/assistant"
  },
  {
    category: "Troubleshooting",
    title: "The AI connection is offline",
    text: "Check the backend URL, provider key, model name and CORS origin. Never send a key to support.",
    link: "/settings"
  },
  {
    category: "Troubleshooting",
    title: "A screenshot is rejected",
    text: "Use JPEG, PNG or WebP and keep the file below 7 MB.",
    link: "/assistant"
  },
  {
    category: "Privacy",
    title: "Browser action permissions",
    text: "Browser actions remain planning-only. Meaningful actions must show the target and require explicit approval.",
    link: "/privacy"
  }
];

export default function HelpCenterPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return articles.filter((article) =>
      (category === "All" || article.category === category) &&
      (!query || `${article.title} ${article.text} ${article.category}`.toLowerCase().includes(query))
    );
  }, [search, category]);
  const categories = ["All", ...new Set(articles.map((article) => article.category))];

  return (
    <main className="help-page">
      <section className="help-hero">
        <div className="eyebrow"><span /> HELP CENTER</div>
        <h1>How can we help?</h1>
        <p>Search setup, feature and troubleshooting guides.</p>
        <label className="help-search">
          <span>Search help</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Try “install”, “provider” or “screenshot”"
          />
        </label>
      </section>

      <section className="help-layout">
        <aside className="help-categories" aria-label="Help categories">
          {categories.map((item) => (
            <button type="button" key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>
              {item}
            </button>
          ))}
        </aside>
        <div className="help-results">
          {visible.length ? visible.map((article) => (
            <Link className="help-result" to={article.link} key={article.title}>
              <span>{article.category}</span>
              <strong>{article.title}</strong>
              <p>{article.text}</p>
              <b>Open guide →</b>
            </Link>
          )) : (
            <div className="help-empty" role="status">No matching help article found.</div>
          )}
        </div>
      </section>
    </main>
  );
}
