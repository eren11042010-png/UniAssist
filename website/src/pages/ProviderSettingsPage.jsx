import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import {
  clearProviderApiKey,
  getProviderApiKey,
  getProviderModels,
  getProviderPreferences,
  saveProviderApiKey,
  saveProviderPreferences
} from "../lib/providerSettings";

export default function ProviderSettingsPage() {
  const initial = getProviderPreferences();
  const { supabase, user } = useAuth();
  const [provider, setProvider] = useState(initial.provider);
  const [model, setModel] = useState(initial.model);
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    setApiKey(getProviderApiKey(provider));
  }, [provider]);

  function selectProvider(nextProvider) {
    setProvider(nextProvider);
    setModel(getProviderModels(nextProvider)[0]);
  }

  async function save(event) {
    event.preventDefault();
    const preferences = saveProviderPreferences(provider, model);
    if (apiKey) saveProviderApiKey(provider, apiKey);
    else clearProviderApiKey(provider);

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
              provider: preferences.provider,
              model: preferences.model
            }
          })
          .eq("id", user.id);
      }
    }
    setStatus("Provider preferences saved. API keys are kept only in this browser session.");
  }

  return (
    <main className="pwa-shell">
      <section className="pwa-page-head">
        <div className="eyebrow"><span /> PROVIDER SETTINGS</div>
        <h1>Choose your AI provider.</h1>
        <p>Provider preferences can be shared through your existing profile. API keys are never written to Supabase.</p>
      </section>
      <form className="provider-settings-card" onSubmit={save}>
        <label>
          Provider
          <select value={provider} onChange={event => selectProvider(event.target.value)}>
            <option value="groq">Groq</option>
            <option value="gemini">Google Gemini</option>
            <option value="openai">OpenAI</option>
          </select>
        </label>
        <label>
          Model
          <select value={model} onChange={event => setModel(event.target.value)}>
            {getProviderModels(provider).map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
        <label>
          Personal API key
          <input
            type="password"
            value={apiKey}
            onChange={event => setApiKey(event.target.value)}
            placeholder="Enter a key only for this browser session"
            autoComplete="off"
          />
        </label>
        <div className="byok-note" role="note">
          <strong>BYOK security notice</strong>
          <p>
            Browser/session storage is not a secure vault. A personal key sent to UniAssist is
            processed in memory over HTTPS and is not stored on the shared backend or in Supabase.
            Clear this page's session to remove the key.
          </p>
        </div>
        <div className="provider-actions">
          <button className="button button-primary" type="submit">Save settings</button>
          <Link className="button button-secondary" to="/tutorial">Replay tutorial</Link>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => {
              clearProviderApiKey(provider);
              setApiKey("");
              setStatus("Personal API key cleared.");
            }}
          >
            Clear key
          </button>
        </div>
        {status && <p className="pwa-status" role="status">{status}</p>}
      </form>
    </main>
  );
}
