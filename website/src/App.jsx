import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { docs, faqs, features, plugins } from "./data";
import { useAuth } from "./auth/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AssistantPage from "./pages/AssistantPage";
import ProviderSettingsPage from "./pages/ProviderSettingsPage";
import WelcomePage from "./pages/WelcomePage";
import OnboardingWizard from "./pages/OnboardingWizard";
import TutorialPage from "./pages/TutorialPage";
import HelpCenterPage from "./pages/HelpCenterPage";
import GettingStartedPage from "./pages/GettingStartedPage";
import { getOnboardingProgress } from "./lib/onboarding";
import AppInstallStatus from "./components/AppInstallStatus";

function useScrollReveal(pathname) {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const elements = [...document.querySelectorAll(
      "[data-reveal], .section-shell:not(.hero-console), .feature-card, .plugin-card, .step-card, .docs-content, .docs-sidebar, .faq-item, .download-card, .install-grid article, .download-spec-grid article, .coming-soon-card, .information-card"
    )];

    if (reducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    elements.forEach((element) => element.classList.remove("is-visible"));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, {
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.08
    });

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);
}

function Logo() {
  return (
    <Link className="brand" to="/" aria-label="UniAssist home">
      <span className="brand-mark" aria-hidden="true"><span>✦</span></span>
      <span>UNIASSIST</span>
    </Link>
  );
}

function PwaInstallButton() {
  const [promptEvent, setPromptEvent] = useState(null);

  useEffect(() => {
    function handleBeforeInstall(event) {
      event.preventDefault();
      setPromptEvent(event);
    }
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  if (!promptEvent) return null;

  return (
    <button
      type="button"
      className="nav-install"
      onClick={async () => {
        await promptEvent.prompt();
        await promptEvent.userChoice;
        setPromptEvent(null);
      }}
    >
      Install app
    </button>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Logo />
        <button
          className="menu-button"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>
        <nav className={open ? "nav-links open" : "nav-links"} aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/features">Features</NavLink>
          <NavLink to="/plugins">Plugins</NavLink>
          <NavLink to="/docs">Documentation</NavLink>
          <NavLink to="/download">Download</NavLink>
          <NavLink to="/faq">FAQ</NavLink>
          <NavLink to="/assistant">Assistant</NavLink>
          <NavLink to="/help">Help</NavLink>
        </nav>
        <div className="nav-actions">
          <PwaInstallButton />
          <Link className="nav-login" to="/settings">Settings</Link>
          <Link className="nav-signup" to="/accounts">Accounts <span>↗</span></Link>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <Logo />
          <p>One intelligent assistant for the websites and tasks you use every day.</p>
        </div>
        <div>
          <strong>Product</strong>
          <Link to="/features">Features</Link>
          <Link to="/plugins">Plugins</Link>
          <Link to="/download">Download</Link>
          <Link to="/docs">Documentation</Link>
        </div>
        <div>
          <strong>Company</strong>
          <Link to="/about">About</Link>
          <a href="mailto:hello@uniassist.app">Contact</a>
        </div>
        <div>
          <strong>Legal</strong>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/faq">FAQ</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} UniAssist</span>
        <span>Understand · Guide · Assist · Act</span>
      </div>
    </footer>
  );
}

function EnergyOrb({ compact = false }) {
  return (
    <div className={compact ? "energy-orb compact" : "energy-orb"} aria-label="UniAssist animated AI energy core">
      <div className="orb-grid" />
      <div className="orb-ring ring-a" />
      <div className="orb-ring ring-b" />
      <div className="orb-core">
        <div className="orb-core-inner" />
        <span className="orb-spark spark-a" />
        <span className="orb-spark spark-b" />
        <span className="orb-spark spark-c" />
      </div>
    </div>
  );
}

function HomePage() {
  return (
    <main>
      <section className="hero hero-console section-shell">
        <div className="hero-atmosphere" aria-hidden="true">
          <span className="atmosphere-line line-a" />
          <span className="atmosphere-line line-b" />
          <span className="atmosphere-line line-c" />
        </div>

        <aside className="hero-side hero-side-left" data-reveal="left" aria-label="UniAssist overview">
          <div className="console-panel console-notice">
            <div className="console-panel-head">
              <span>NOTIFICATIONS</span>
              <i>01</i>
            </div>
            <div className="notice-row">
              <span className="notice-state" />
              <div>
                <strong>Assistant ready</strong>
                <small>System online</small>
              </div>
            </div>
            <div className="notice-row">
              <span className="notice-state cyan" />
              <div>
                <strong>Website context</strong>
                <small>Available on supported pages</small>
              </div>
            </div>
          </div>

          <div className="console-panel console-capabilities">
            <div className="console-panel-head">
              <span>CAPABILITIES</span>
              <i>06</i>
            </div>
            <div className="capability-rail">
              {[
                ["01", "Understand"],
                ["02", "Detect"],
                ["03", "Plan"],
                ["04", "Voice"]
              ].map(([number, label]) => (
                <div className="capability-row" key={label}>
                  <span>{number}</span>
                  <strong>{label}</strong>
                  <i />
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="hero-center" data-reveal="pop">
          <div className="hero-heading">
            <div className="eyebrow"><span /> INTELLIGENT WEB ASSISTANT</div>
            <h1>One Assistant.<br /><em>Endless Possibilities.</em></h1>
            <p>
              Understand websites, simplify tasks, and interact with your digital world
              using one intelligent assistant.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/download">Get Started <span>↗</span></Link>
              <Link className="button button-secondary" to="/features">Explore Features <span>↓</span></Link>
            </div>
          </div>

          <div className="hero-visual" role="img" aria-label="UniAssist central AI energy core">
            <div className="visual-coordinate coordinate-a">CORE / UA-01</div>
            <div className="visual-coordinate coordinate-b">SYSTEM READY</div>
            <div className="orb-aura aura-a" />
            <div className="orb-aura aura-b" />
            <EnergyOrb />
            <div className="orb-caption">
              <span>UniAssist Core</span>
              <strong>ACTIVE</strong>
            </div>
          </div>
        </div>

        <aside className="hero-side hero-side-right" data-reveal="right" aria-label="UniAssist system information">
          <div className="console-panel console-identity">
            <div className="console-panel-head">
              <span>ASSISTANT</span>
              <i>AI</i>
            </div>
            <div className="identity-orbit">
              <span className="identity-node" />
              <strong>UA</strong>
            </div>
            <div className="identity-copy">
              <strong>UniAssist</strong>
              <span>Digital guidance system</span>
            </div>
          </div>

          <div className="console-panel console-system">
            <div className="console-panel-head">
              <span>SYSTEM STATUS</span>
              <i>LIVE</i>
            </div>
            <div className="system-metric">
              <span>Website context</span>
              <strong>Ready</strong>
            </div>
            <div className="system-metric">
              <span>Voice assistant</span>
              <strong>On demand</strong>
            </div>
            <div className="system-metric">
              <span>Element scanner</span>
              <strong>Enabled</strong>
            </div>
          </div>
        </aside>
      </section>

      <section className="features section-shell" id="features">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span /> CAPABILITIES</div>
            <h2>Built for the way you work.</h2>
          </div>
          <p>A focused set of capabilities designed to help you understand and navigate the web.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className="feature-top">
                <span className="feature-icon">{feature.icon}</span>
                <span className="feature-number">{feature.number}</span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
              <span className="feature-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="how section-shell">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span /> HOW IT WORKS</div>
            <h2>From install to assistance.</h2>
          </div>
        </div>
        <div className="steps">
          {[
            ["01", "Install", "Open the browser app or install UniAssist as a PWA on Android or Windows."],
            ["02", "Open", "Launch UniAssist on a supported website with the extension popup."],
            ["03", "Interact", "Chat, speak, scan the page or request a permission-based action."]
          ].map(([number, title, text]) => (
            <article className="step-card" key={title}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="plugin-preview section-shell">
        <div className="plugin-preview-copy">
          <div className="eyebrow"><span /> EXTENSION ECOSYSTEM</div>
          <h2>One core.<br />More possibilities.</h2>
          <p>Explore available UniAssist capabilities and planned integrations clearly separated by status.</p>
          <Link className="button button-secondary" to="/plugins">Explore Plugins <span>→</span></Link>
        </div>
        <div className="plugin-preview-grid">
          {plugins.slice(0, 3).map((plugin) => (
            <article className="mini-plugin" key={plugin.name}>
              <span className="mini-plugin-icon">{plugin.icon}</span>
              <div><strong>{plugin.name}</strong><small>{plugin.category}</small></div>
              <span className="status-dot" />
            </article>
          ))}
        </div>
      </section>

      <section className="provider-section section-shell">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span /> AI PROVIDERS</div>
            <h2>Connected intelligence.</h2>
          </div>
          <p>UniAssist uses the configured local backend today, with provider expansion planned.</p>
        </div>
        <div className="provider-grid">
          <article className="provider-card">
            <div className="provider-card-top">
              <span className="provider-mark">G</span>
              <span className="provider-status">Active</span>
            </div>
            <h3>Groq</h3>
            <p>Configured through the existing local Express backend.</p>
          </article>
          <article className="provider-card">
            <div className="provider-card-top">
              <span className="provider-mark">C</span>
              <span className="provider-status">Native</span>
            </div>
            <h3>Chrome Speech</h3>
            <p>Browser speech recognition and voice playback for supported devices.</p>
          </article>
          <article className="provider-card">
            <div className="provider-card-top">
              <span className="provider-mark">+</span>
              <span className="provider-status planned">Planned</span>
            </div>
            <h3>More providers</h3>
            <p>Additional provider adapters can be added without changing this public experience.</p>
          </article>
        </div>
      </section>

      <section className="cta section-shell">
        <div>
          <div className="eyebrow"><span /> READY WHEN YOU ARE</div>
          <h2>Make every website easier to understand.</h2>
        </div>
        <Link className="button button-primary" to="/download">Download UniAssist <span>↗</span></Link>
      </section>
    </main>
  );
}

function PageHero({ eyebrow, title, text }) {
  return (
    <section className="page-hero section-shell" data-reveal="fade">
      <div className="eyebrow"><span /> {eyebrow}</div>
      <h1>{title}</h1>
      {text && <p>{text}</p>}
    </section>
  );
}

function PluginsPage() {
  const [filter, setFilter] = useState("All");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Name");
  const filters = ["All", "Available", "Planned"];
  const categories = ["All", ...new Set(plugins.map((plugin) => plugin.category))];
  let visible = plugins.filter((plugin) => {
    const matchesStatus = filter === "All" || plugin.status === filter;
    const matchesCategory = category === "All" || plugin.category === category;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query ||
      plugin.name.toLowerCase().includes(query) ||
      plugin.description.toLowerCase().includes(query) ||
      plugin.category.toLowerCase().includes(query);
    return matchesStatus && matchesCategory && matchesSearch;
  });
  visible = [...visible].sort((a, b) => sort === "Status"
    ? a.status.localeCompare(b.status) || a.name.localeCompare(b.name)
    : a.name.localeCompare(b.name));

  function clearFilters() {
    setFilter("All");
    setCategory("All");
    setSearch("");
    setSort("Name");
  }

  return (
    <main>
      <PageHero
        eyebrow="PLUGIN MARKETPLACE"
        title="Extend UniAssist."
        text="Explore available capabilities and clearly separated integrations that are still planned."
      />
      <section className="plugins section-shell">
        <div className="catalog-note" role="note">
          Demo catalog — entries are clearly labelled until live plugin configuration is added.
        </div>
        <div className="plugin-toolbar">
          <label className="plugin-search">
            <span>Search plugins</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search capabilities..."
            />
          </label>
          <label>
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label>
            <span>Sort</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option>Name</option>
              <option>Status</option>
            </select>
          </label>
          <button className="filter-reset" type="button" onClick={clearFilters}>Reset</button>
        </div>
        <div className="filter-row" role="group" aria-label="Filter plugins">
          {filters.map((name) => (
            <button
              type="button"
              className={filter === name ? "filter-button active" : "filter-button"}
              onClick={() => setFilter(name)}
              key={name}
            >
              {name}
            </button>
          ))}
          <span className="result-count">{visible.length} result{visible.length === 1 ? "" : "s"}</span>
        </div>
        {visible.length ? (
          <div className="plugin-grid">
            {visible.map((plugin) => (
              <article className="plugin-card" key={plugin.name}>
                <div className="plugin-card-head">
                  <span className="plugin-icon">{plugin.icon}</span>
                  <span className={plugin.available ? "availability available" : "availability planned"}>
                    {plugin.status}
                  </span>
                </div>
                <span className="plugin-category">{plugin.category}</span>
                <h2>{plugin.name}</h2>
                <p>{plugin.description}</p>
                <div className="plugin-meta">
                  <span>{plugin.implementation}</span>
                  <small>{plugin.requirements}</small>
                </div>
                <button type="button" className="plugin-connect" disabled>
                  {plugin.available ? "Built into extension" : "Coming soon"}
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="public-empty" role="status">
            <span>⌕</span>
            <h2>No plugins found</h2>
            <p>Try a different search, category or availability filter.</p>
            <button className="button button-secondary" type="button" onClick={clearFilters}>Clear filters</button>
          </div>
        )}
      </section>
    </main>
  );
}

function DownloadPage() {
  return (
    <main>
      <PageHero
        eyebrow="GET UNIASSIST"
        title="Get UniAssist on every device."
        text="Open the browser app now, install it on Android or Windows, or use the Chrome extension for supported websites."
      />
      <section className="download section-shell">
        <div className="download-card">
          <div className="download-icon">U<span>✦</span></div>
          <div>
            <span className="download-kicker">UNIASSIST UNIVERSAL APP</span>
            <h2>UniAssist Browser / PWA</h2>
            <p>Available now · Desktop and Android</p>
          </div>
          <Link className="button button-primary" to="/assistant">Open UniAssist <span>→</span></Link>
        </div>
        <div className="download-notice" role="status">
          <strong>Installation status</strong>
          <AppInstallStatus />
        </div>
        <div className="download-spec-grid">
          <article>
            <span>Android</span>
            <strong>PWA install</strong>
            <p>Open in Android Chrome, use the Install app banner or Add to Home screen.</p>
          </article>
          <article>
            <span>Windows</span>
            <strong>PWA install</strong>
            <p>Open in Chrome or Edge, then choose Install app from the browser menu.</p>
          </article>
          <article>
            <span>Native packages</span>
            <strong>Coming soon</strong>
            <p>Signed APK and EXE downloads are not available yet. No fake download links are used.</p>
          </article>
        </div>
        <div className="install-grid">
          <article>
            <span>01</span>
            <h3>Android Chrome</h3>
            <p>Open this HTTPS website, choose Install app or Add to Home screen, then launch UniAssist.</p>
            <AppInstallStatus compact />
          </article>
          <article>
            <span>02</span>
            <h3>Windows Chrome / Edge</h3>
            <p>Open the browser menu and choose Install UniAssist. The app will open as a standalone window.</p>
            <AppInstallStatus compact />
          </article>
          <article>
            <span>03</span>
            <h3>Chrome Extension</h3>
            <p>Developer testing remains available through chrome://extensions and Load unpacked.</p>
            <strong className="download-status-label">Coming soon to Web Store</strong>
          </article>
        </div>
      </section>
    </main>
  );
}

function FeaturesPage() {
  return (
    <main>
      <PageHero
        eyebrow="PRODUCT FEATURES"
        title="Understand more. Act with clarity."
        text="Explore the capabilities currently built into UniAssist and the areas planned for future releases."
      />
      <section className="features section-shell feature-page">
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className="feature-top">
                <span className="feature-icon">{feature.icon}</span>
                <span className="feature-number">{feature.number}</span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
              <span className="feature-status">Built into extension</span>
            </article>
          ))}
        </div>
      </section>
      <section className="cta section-shell">
        <div>
          <div className="eyebrow"><span /> DOCUMENTATION</div>
          <h2>Learn how UniAssist works.</h2>
        </div>
        <Link className="button button-secondary" to="/docs">Open documentation <span>→</span></Link>
      </section>
    </main>
  );
}

function DocsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [activeId, setActiveId] = useState(docs[0]?.id);
  const categories = ["All", ...new Set(docs.map((item) => item.category))];
  const query = search.trim().toLowerCase();
  const visible = docs.filter((item) =>
    (category === "All" || item.category === category) &&
    (!query ||
      item.title.toLowerCase().includes(query) ||
      item.summary.toLowerCase().includes(query) ||
      item.content.join(" ").toLowerCase().includes(query))
  );
  const active = visible.find((item) => item.id === activeId) || visible[0];

  useEffect(() => {
    if (visible.length && !visible.some((item) => item.id === activeId)) {
      setActiveId(visible[0].id);
    }
  }, [search, category]);

  return (
    <main>
      <PageHero
        eyebrow="DOCUMENTATION"
        title="Everything you need to run UniAssist."
        text="Installation, usage, permissions and troubleshooting for the local developer build."
      />
      <section className="docs-layout section-shell">
        <aside className="docs-sidebar">
          <label className="docs-search">
            <span>Search documentation</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search guides..."
            />
          </label>
          <label className="docs-category">
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <nav className="docs-nav" aria-label="Documentation articles">
            {visible.map((item) => (
              <button
                type="button"
                className={active?.id === item.id ? "active" : ""}
                onClick={() => setActiveId(item.id)}
                key={item.id}
              >
                <span>{item.category}</span>
                <strong>{item.title}</strong>
              </button>
            ))}
          </nav>
          {!visible.length && (
            <div className="docs-empty" role="status">No documentation matches this search.</div>
          )}
        </aside>
        <article className="docs-content">
          {active ? (
            <>
              <div className="docs-meta">{active.category}</div>
              <h2>{active.title}</h2>
              <p className="docs-summary">{active.summary}</p>
              <ol>
                {active.content.map((line) => <li key={line}>{line}</li>)}
              </ol>
            </>
          ) : (
            <div className="public-empty">
              <h2>No article selected</h2>
              <p>Clear the search or category filter to view documentation.</p>
            </div>
          )}
        </article>
      </section>
    </main>
  );
}

function FaqPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState(0);
  const categories = ["All", ...new Set(faqs.map((item) => item.category))];
  const query = search.trim().toLowerCase();
  const visible = faqs.filter((item) =>
    (category === "All" || item.category === category) &&
    (!query ||
      item.category.toLowerCase().includes(query) ||
      item.question.toLowerCase().includes(query) ||
      item.answer.toLowerCase().includes(query))
  );

  useEffect(() => {
    setOpenIndex(visible.length ? 0 : -1);
  }, [search, category]);

  return (
    <main>
      <PageHero
        eyebrow="FAQ"
        title="Questions, answered clearly."
        text="Product, installation, privacy and technical information about UniAssist."
      />
      <section className="faq-layout section-shell">
        <div className="faq-controls">
          <label>
            <span>Search FAQ</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search questions..."
            />
          </label>
          <label>
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
        </div>
        {visible.length ? (
          <div className="faq-list">
            {visible.map((item, index) => {
              const open = openIndex === index;
              return (
                <article className={open ? "faq-item open" : "faq-item"} key={item.question}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenIndex(open ? -1 : index)}
                  >
                    <span>{item.category}</span>
                    <strong>{item.question}</strong>
                    <i>{open ? "−" : "+"}</i>
                  </button>
                  {open && <p>{item.answer}</p>}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="public-empty" role="status">
            <h2>No FAQ matches found</h2>
            <p>Try another search or category.</p>
            <button
              className="button button-secondary"
              type="button"
              onClick={() => { setSearch(""); setCategory("All"); }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

function ComingSoonPage({ mode = "Accounts" }) {
  return (
    <main className="coming-soon section-shell">
      <div className="coming-soon-card">
        <div className="eyebrow"><span /> PUBLIC WEBSITE</div>
        <h1>{mode} coming soon</h1>
        <p>
          Authentication and account features are paused. This page is available only to clearly identify the future state; no signup or login is attempted.
        </p>
        <Link className="button button-primary" to="/">Return home <span>→</span></Link>
      </div>
    </main>
  );
}

function InformationPage({ mode }) {
  const content = {
    About: {
      eyebrow: "ABOUT UNIASSIST",
      title: "A clearer way to use the web.",
      text: "UniAssist is a Chrome extension product designed to explain websites, guide tasks and provide consent-based AI assistance."
    },
    Privacy: {
      eyebrow: "PRIVACY POLICY",
      title: "Privacy starts with clear consent.",
      text: "This website does not collect account credentials. Screenshot and page-context features remain permission-based within the extension and should be reviewed before real deployment."
    },
    Terms: {
      eyebrow: "TERMS",
      title: "Use UniAssist responsibly.",
      text: "UniAssist is a developer-stage assistant. Users remain responsible for reviewing AI guidance and approving sensitive website actions."
    },
    Contact: {
      eyebrow: "CONTACT",
      title: "Start a conversation.",
      text: "For product or support questions, use the project contact address after it is connected to a real support inbox."
    }
  };
  const item = content[mode];
  return (
    <main>
      <PageHero eyebrow={item.eyebrow} title={item.title} text={item.text} />
      <section className="information section-shell">
        <div className="information-card">
          <span>{mode} status</span>
          <p>This public page is a clearly labelled product placeholder and does not imply a completed legal or support service.</p>
          {mode === "Contact"
            ? <a className="button button-secondary" href="mailto:hello@uniassist.app">hello@uniassist.app</a>
            : <Link className="button button-secondary" to="/">Return home</Link>}
        </div>
      </section>
    </main>
  );
}

function AuthForm({ mode }) {
  const { isConfigured, signUp, signIn, resetPassword, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState(isConfigured ? "idle" : "error");
  const [message, setMessage] = useState(
    isConfigured ? "" : "Authentication is not configured. Add Supabase environment values to enable this form."
  );
  const isSignup = mode === "signup";
  const isForgot = mode === "forgot";

  const title = isSignup
    ? "Create your account"
    : isForgot
      ? "Reset your password"
      : "Welcome back";

  async function submit(event) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    if (!isConfigured) {
      setStatus("error");
      setMessage("Authentication is not configured. Add Supabase environment values to enable this form.");
      return;
    }

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();

    try {
      if (isForgot) {
        const { error } = await resetPassword(email);
        if (error) throw error;
        setStatus("success");
        setMessage("If an account exists for this email, a password reset link has been sent.");
        return;
      }

      const password = String(form.get("password") || "");
      if (password.length < 8) throw new Error("Password must be at least 8 characters.");

      if (isSignup) {
        const displayName = String(form.get("name") || "").trim();
        const { data, error } = await signUp(email, password, {
          full_name: displayName
        });
        if (error) throw error;

        if (data?.session) {
          setStatus("success");
          setMessage("Account created successfully.");
          navigate("/dashboard");
        } else {
          setStatus("success");
          setMessage("Account created. Check your email to confirm your address before logging in.");
        }
        return;
      }

      const { error } = await signIn(email, password);
      if (error) throw error;
      setStatus("success");
      setMessage("Login successful.");
      navigate(location.state?.from === "/dashboard" ? "/dashboard" : "/dashboard");
    } catch (error) {
      setStatus("error");
      setMessage(error?.message || "The request could not be completed.");
    }
  }

  if (user && mode !== "forgot") {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <main className="auth-page">
      <Link className="auth-logo" to="/"> <Logo /> </Link>
      <section className="auth-card">
        <div className="auth-orb"><EnergyOrb compact /></div>
        <div className="auth-form-wrap">
          <div className="auth-heading">
            <span>{isSignup ? "NEW ACCOUNT" : isForgot ? "ACCOUNT RECOVERY" : "ACCOUNT LOGIN"}</span>
            <h1>{title}</h1>
          </div>
          {status === "error" && (
            <div className="auth-notice auth-error" role="alert">
              <strong>Unable to continue</strong>
              <p>{message}</p>
            </div>
          )}
          {status === "success" && (
            <div className="auth-notice auth-success" role="status">
              <strong>{isForgot ? "Reset email requested" : "Success"}</strong>
              <p>{message}</p>
            </div>
          )}
          {(status === "idle" || status === "error") && (
            <form className="auth-form" onSubmit={submit}>
              {isSignup && (
                <label>
                  Full name
                  <input type="text" name="name" autoComplete="name" required placeholder="Your name" />
                </label>
              )}
              <label>
                Email address
                <input type="email" name="email" autoComplete="email" required placeholder="you@example.com" />
              </label>
              {!isForgot && (
                <label>
                  Password
                  <input type="password" name="password" autoComplete={isSignup ? "new-password" : "current-password"} required minLength="8" placeholder="At least 8 characters" />
                </label>
              )}
              {isSignup && (
                <label className="auth-check">
                  <input type="checkbox" required />
                  <span>I agree to the Terms and Privacy Policy.</span>
                </label>
              )}
              <button className="button button-primary auth-submit" type="submit" disabled={status === "loading"}>
                {status === "loading"
                  ? "Please wait..."
                  : isSignup
                    ? "Create account"
                    : isForgot
                      ? "Send reset link"
                      : "Log in"} <span>{status === "loading" ? "" : "→"}</span>
              </button>
            </form>
          )}
          {!isForgot && (
            <div className="auth-links">
              {isSignup
                ? <span>Already have an account? <Link to="/login">Log in</Link></span>
                : <><Link to="/forgot-password">Forgot password?</Link><span>New to UniAssist? <Link to="/signup">Create account</Link></span></>}
            </div>
          )}
          {isForgot && <div className="auth-links"><Link to="/login">Back to login</Link></div>}
        </div>
      </section>
    </main>
  );
}

function ResetPasswordPage() {
  const { isConfigured, updatePassword, user } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    if (!isConfigured) {
      setStatus("error");
      setMessage("Authentication is not configured.");
      return;
    }

    const password = String(new FormData(event.currentTarget).get("password") || "");
    if (password.length < 8) {
      setStatus("error");
      setMessage("Password must be at least 8 characters.");
      return;
    }

    const { error } = await updatePassword(password);
    if (error) {
      setStatus("error");
      setMessage(error.message);
      return;
    }

    setStatus("success");
    setMessage("Password updated successfully.");
  }

  if (isConfigured && !user && status === "idle") {
    return <Navigate to="/forgot-password" replace />;
  }

  return (
    <main className="auth-page">
      <Link className="auth-logo" to="/"><Logo /></Link>
      <section className="auth-card reset-card">
        <div className="auth-orb"><EnergyOrb compact /></div>
        <div className="auth-form-wrap">
          <div className="auth-heading">
            <span>SECURE PASSWORD RESET</span>
            <h1>Choose a new password</h1>
          </div>
          {status === "error" && <div className="auth-notice auth-error" role="alert"><strong>Could not update password</strong><p>{message}</p></div>}
          {status === "success" && (
            <div className="auth-notice auth-success" role="status">
              <strong>Password updated</strong>
              <p>{message}</p>
              <button type="button" onClick={() => navigate("/dashboard")}>Continue to dashboard</button>
            </div>
          )}
          {(status === "idle" || status === "error") && (
            <form className="auth-form" onSubmit={submit}>
              <label>
                New password
                <input type="password" name="password" autoComplete="new-password" required minLength="8" placeholder="At least 8 characters" />
              </label>
              <button className="button button-primary auth-submit" type="submit" disabled={status === "loading"}>
                {status === "loading" ? "Please wait..." : "Update password"} <span>→</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

function DashboardPage() {
  const { supabase, user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [timezone, setTimezone] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadDashboard() {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const [profileResult, activityResult] = await Promise.all([
      supabase
        .from("profiles")
        .select("display_name,timezone,avatar_url,preferences,updated_at")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("dashboard_activity")
        .select("id,activity_type,metadata,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10)
    ]);

    if (profileResult.error) {
      setError(profileResult.error.message);
    } else {
      setProfile(profileResult.data);
      setDisplayName(profileResult.data?.display_name || user.user_metadata?.full_name || "");
      setTimezone(profileResult.data?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "");
    }

    if (activityResult.error) {
      setError((current) => current || activityResult.error.message);
    } else {
      setActivity(activityResult.data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, [supabase, user]);

  async function saveProfile(event) {
    event.preventDefault();
    if (!supabase || !user) return;

    setSaving(true);
    setError("");
    setSuccess("");

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        display_name: displayName.trim(),
        timezone: timezone.trim()
      })
      .eq("id", user.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess("Profile updated successfully.");
      await loadDashboard();
    }
    setSaving(false);
  }

  return (
    <main>
      <PageHero
        eyebrow="ACCOUNT DASHBOARD"
        title="Good to see you."
        text="Authentication and account data are not connected yet."
      />
      <section className="dashboard section-shell">
        {loading ? (
          <article className="dashboard-card wide dashboard-loading" role="status">
            Loading profile and activity...
          </article>
        ) : error ? (
          <article className="dashboard-card wide dashboard-error" role="alert">
            <span className="dashboard-label">DATA UNAVAILABLE</span>
            <h2>Could not load dashboard</h2>
            <p>{error}</p>
            <button className="button button-secondary" type="button" onClick={loadDashboard}>Try again</button>
          </article>
        ) : (
          <>
            <article className="dashboard-card wide">
              <span className="dashboard-label">PROFILE</span>
              <h2>{profile?.display_name || user?.email || "UniAssist user"}</h2>
              <form className="profile-form" onSubmit={saveProfile}>
                <label>
                  Display name
                  <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
                </label>
                <label>
                  Timezone
                  <input value={timezone} onChange={(event) => setTimezone(event.target.value)} />
                </label>
                <button className="button button-primary" type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save profile"}
                </button>
              </form>
              {success && <p className="dashboard-success" role="status">{success}</p>}
            </article>
            <article className="dashboard-card">
              <span className="dashboard-label">EXTENSION</span>
              <h3>Not connected</h3>
              <p>No extension-link token is configured yet.</p>
            </article>
            <article className="dashboard-card">
              <span className="dashboard-label">ACTIVITY</span>
              {activity.length ? (
                <ul className="activity-list">
                  {activity.map((item) => (
                    <li key={item.id}>
                      <strong>{item.activity_type}</strong>
                      <span>{new Date(item.created_at).toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <h3>No activity yet</h3>
                  <p>Your recent UniAssist activity will appear here.</p>
                </>
              )}
            </article>
          </>
        )}
      </section>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="not-found section-shell">
      <span>404</span>
      <h1>Page not found.</h1>
      <Link className="button button-primary" to="/">Return home</Link>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  useScrollReveal(location.pathname);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    if (
      location.pathname === "/" &&
      !getOnboardingProgress().completed
    ) {
      navigate("/welcome", { replace: true });
    }
  }, [location.pathname, navigate]);

  const isStandalonePage = [
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/accounts",
    "/welcome",
    "/onboarding",
    "/tutorial"
  ].includes(location.pathname);

  return (
    <>
      {!isStandalonePage && <Header />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/plugins" element={<PluginsPage />} />
        <Route path="/download" element={<DownloadPage />} />
        <Route path="/docs" element={<DocsPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/about" element={<InformationPage mode="About" />} />
        <Route path="/privacy" element={<InformationPage mode="Privacy" />} />
        <Route path="/terms" element={<InformationPage mode="Terms" />} />
        <Route path="/contact" element={<InformationPage mode="Contact" />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/settings" element={<ProviderSettingsPage />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/onboarding" element={<OnboardingWizard />} />
        <Route path="/tutorial" element={<TutorialPage />} />
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/getting-started" element={<GettingStartedPage />} />
        <Route path="/accounts" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/login" element={<AuthForm mode="login" />} />
        <Route path="/signup" element={<AuthForm mode="signup" />} />
        <Route path="/forgot-password" element={<AuthForm mode="forgot" />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {!isStandalonePage && <Footer />}
    </>
  );
}
