const PREFERENCE_KEY = "uniassist:pwa:preferences";
const API_KEY_PREFIX = "uniassist:pwa:key:";

const MODELS = {
  groq: ["openai/gpt-oss-20b", "llama-3.3-70b-versatile"],
  gemini: ["gemini-2.0-flash", "gemini-1.5-pro"],
  openai: ["gpt-4o-mini", "gpt-4o"]
};

export function getProviderModels(provider) {
  return MODELS[provider] || [];
}

export function getProviderPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFERENCE_KEY) || "{}");
    const provider = ["groq", "gemini", "openai"].includes(saved.provider)
      ? saved.provider
      : "groq";
    const model = getProviderModels(provider).includes(saved.model)
      ? saved.model
      : getProviderModels(provider)[0];
    return { provider, model };
  } catch {
    return { provider: "groq", model: getProviderModels("groq")[0] };
  }
}

export function saveProviderPreferences(provider, model) {
  const safeProvider = ["groq", "gemini", "openai"].includes(provider) ? provider : "groq";
  const safeModel = getProviderModels(safeProvider).includes(model)
    ? model
    : getProviderModels(safeProvider)[0];
  localStorage.setItem(PREFERENCE_KEY, JSON.stringify({
    provider: safeProvider,
    model: safeModel
  }));
  return { provider: safeProvider, model: safeModel };
}

export function getProviderApiKey(provider) {
  const safeProvider = ["groq", "gemini", "openai"].includes(provider) ? provider : "groq";
  return sessionStorage.getItem(`${API_KEY_PREFIX}${safeProvider}`) || "";
}

export function saveProviderApiKey(provider, apiKey) {
  const safeProvider = ["groq", "gemini", "openai"].includes(provider) ? provider : "groq";
  if (typeof apiKey !== "string" || !apiKey.trim()) {
    sessionStorage.removeItem(`${API_KEY_PREFIX}${safeProvider}`);
    return;
  }
  sessionStorage.setItem(`${API_KEY_PREFIX}${safeProvider}`, apiKey.trim());
}

export function clearProviderApiKey(provider) {
  saveProviderApiKey(provider, "");
}
