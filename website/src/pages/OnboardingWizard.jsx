import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import {
  getProviderApiKey,
  getProviderModels,
  getProviderPreferences,
  saveProviderApiKey,
  saveProviderPreferences
} from "../lib/providerSettings";
import { completeOnboarding, getOnboardingProgress, saveOnboardingProgress } from "../lib/onboarding";
import { sendChatRequest } from "../lib/uniassistApi";
import HelpTip from "../components/HelpTip";

const steps = [
  { title: "Account", subtitle: "Optional account setup" },
  { title: "Provider", subtitle: "Choose an AI provider" },
  { title: "API key", subtitle: "Configure secure access" },
  { title: "Connection", subtitle: "Test your setup" },
  { title: "Tutorial", subtitle: "Learn the basics" }
];

export default function OnboardingWizard() {
  const navigate = useNavigate();
  const { supabase, user, isConfigured } = useAuth();
  const stored = getOnboardingProgress();
  const initialPreferences = getProviderPreferences();
  const [step, setStep] = useState(Math.min(stored.step, steps.length - 1));
  const [provider, setProvider] = useState(initialPreferences.provider);
  const [model, setModel] = useState(initialPreferences.model);
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setApiKey(getProviderApiKey(provider));
  }, [provider]);

  useEffect(() => {
    saveOnboardingProgress({ step });
  }, [step]);

  function selectProvider(nextProvider) {
    setProvider(nextProvider);
    setModel(getProviderModels(nextProvider)[0]);
    setStatus("idle");
  }

  async function saveProvider() {
    saveProviderPreferences(provider, model);
    if (apiKey.trim()) saveProviderApiKey(provider, apiKey.trim());
    else {
      setStatus("error");
      setMessage("Add a personal API key or choose Skip for now.");
      return;
    }
    setStatus("idle");
    setMessage("");
    setStep(3);
  }

  async function testConnection() {
    setStatus("loading");
    setMessage("Testing the selected provider...");
    try {
      const key = apiKey.trim();
      if (!key) throw new Error("No API key is configured for this browser session.");
      await sendChatRequest({
        message: "Reply with exactly: UniAssist connection successful.",
        provider,
        model,
        apiKey: key
      });
      setStatus("success");
      setMessage("Connection successful.");
    } catch (error) {
      setStatus("error");
      setMessage(error?.message || "The connection could not be verified.");
    }
  }

  async function finish() {
    completeOnboarding();
    if (supabase && user) {
      const { data, error } = await supabase
        .from("profiles")
        .select("preferences")
        .eq("id", user.id)
        .maybeSingle();
      if (!error) {
        await supabase
          .from("profiles")
          .update({
            preferences: {
              ...(data?.preferences || {}),
              onboarding_completed: true
            }
          })
          .eq("id", user.id);
      }
    }
    navigate("/assistant");
  }

  return (
    <main className="onboarding-page">
      <section className="onboarding-card">
        <header className="onboarding-header">
          <Link className="brand onboarding-brand" to="/">
            <span className="brand-mark"><span>✦</span></span>
            <span>UNIASSIST</span>
          </Link>
          <button type="button" className="onboarding-skip" onClick={finish}>
            Skip setup
          </button>
        </header>

        <div className="onboarding-progress" aria-label={`Step ${step + 1} of ${steps.length}`}>
          {steps.map((item, index) => (
            <span key={item.title} className={index <= step ? "active" : ""}>
              <b>{index + 1}</b>
              <small>{item.title}</small>
            </span>
          ))}
        </div>

        <div className="onboarding-content">
          <div className="eyebrow"><span /> STEP {step + 1} OF {steps.length}</div>
          <h1>{steps[step].title}</h1>
          <p className="onboarding-subtitle">{steps[step].subtitle}</p>

          {step === 0 && (
            <div className="onboarding-options">
              <article>
                <h2>{user ? "Account detected" : "Use an account"}</h2>
                <p>{user ? "Your account is ready for shared preferences." : "Accounts are optional. Sign in or create one to keep profile preferences."}</p>
                <div className="onboarding-actions">
                  {!user && isConfigured && <Link className="button button-secondary" to="/login">Sign in</Link>}
                  {!user && isConfigured && <Link className="button button-secondary" to="/signup">Create account</Link>}
                  <button type="button" className="button button-primary" onClick={() => setStep(1)}>Continue</button>
                </div>
              </article>
            </div>
          )}

          {step === 1 && (
            <div className="onboarding-options provider-grid">
              {["groq", "gemini", "openai"].map((option) => (
                <button
                  type="button"
                  key={option}
                  className={provider === option ? "provider-option active" : "provider-option"}
                  onClick={() => selectProvider(option)}
                >
                  <strong>{option === "gemini" ? "Google Gemini" : option === "openai" ? "OpenAI" : "Groq"}</strong>
                  <span>{getProviderModels(option)[0]}</span>
                </button>
              ))}
              <label className="model-select">
                Model
                <select value={model} onChange={(event) => setModel(event.target.value)}>
                  {getProviderModels(provider).map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <button type="button" className="button button-primary" onClick={() => setStep(2)}>Continue</button>
            </div>
          )}

          {step === 2 && (
            <div className="onboarding-options">
              <label className="api-key-field">
                <span>
                  Personal API key
                  <HelpTip label="API key privacy help">
                    Never share this key with support or other users. It is kept in browser session storage and sent only to the configured backend.
                  </HelpTip>
                </span>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  placeholder="Enter the key for the selected provider"
                  autoComplete="off"
                />
              </label>
              {status === "error" && <p className="onboarding-error" role="alert">{message}</p>}
              <div className="byok-note">
                <strong>Privacy warning</strong>
                <p>Browser storage is not a secure vault. A personal key is processed in memory over HTTPS and is never stored in Supabase.</p>
              </div>
              <div className="onboarding-actions">
                <button type="button" className="button button-secondary" onClick={() => setStep(3)}>Skip for now</button>
                <button type="button" className="button button-primary" onClick={saveProvider}>Save and continue</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="onboarding-options">
              <div className="connection-card">
                <span className={status === "success" ? "connection-dot success" : "connection-dot"} />
                <div>
                  <strong>{provider} connection</strong>
                  <p>{status === "success" ? "AI connection verified." : "Test your provider before using the assistant."}</p>
                </div>
              </div>
              {message && <p className={status === "error" ? "onboarding-error" : "onboarding-status"}>{message}</p>}
              <div className="onboarding-actions">
                <button type="button" className="button button-secondary" onClick={() => setStep(4)}>Skip test</button>
                <button type="button" className="button button-primary" onClick={testConnection} disabled={status === "loading"}>
                  {status === "loading" ? "Testing..." : "Test connection"}
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="onboarding-options tutorial-preview">
              <article><strong>AI Chat</strong><p>Ask “Explain this page” to understand a website.</p></article>
              <article><strong>Smart Planning</strong><p>Ask “Plan my first university application step”.</p></article>
              <article><strong>Screenshot Analysis</strong><p>Attach a screenshot and ask what is visible.</p></article>
              <article><strong>Website Understanding</strong><p>Use the Chrome extension for page context.</p></article>
              <div className="onboarding-actions">
                <Link className="button button-secondary" to="/tutorial">Open full tutorial</Link>
                <button type="button" className="button button-primary" onClick={finish}>Start using UniAssist</button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
