import { GroqAdapter } from "./groq-adapter.js";
import { GeminiAdapter } from "./gemini-adapter.js";
import { OpenAIAdapter } from "./openai-adapter.js";
import { ProviderError } from "./provider-adapter.js";

export function createProviderRegistry(config, dependencies = {}) {
  const registry = new Map([
    ["groq", new GroqAdapter({
      apiKey: config.groq?.apiKey,
      fetchImpl: dependencies.groqFetch,
      timeoutMs: config.providerTimeoutMs
    })],
    ["gemini", new GeminiAdapter({
      apiKey: config.gemini?.apiKey,
      fetchImpl: dependencies.geminiFetch || globalThis.fetch,
      timeoutMs: config.providerTimeoutMs
    })],
    ["openai", new OpenAIAdapter({
      apiKey: config.openai?.apiKey,
      fetchImpl: dependencies.openaiFetch || globalThis.fetch,
      timeoutMs: config.providerTimeoutMs
    })]
  ]);

  return {
    get(provider) {
      const adapter = registry.get(provider);
      if (!adapter) throw new ProviderError("Unsupported provider.", { statusCode: 400, code: "unsupported_provider" });
      return adapter;
    },
    validate(provider, model, capability) {
      const adapter = registry.get(provider);
      if (!adapter) throw new ProviderError("Unsupported provider.", { statusCode: 400, code: "unsupported_provider" });
      if (!adapter.supportsModel(model, capability)) {
        throw new ProviderError(`The ${provider} model does not support ${capability}.`, {
          statusCode: 400,
          code: "unsupported_model"
        });
      }
      return true;
    },
    availableProviders(apiKeyOverrides = {}) {
      return [...registry.entries()]
        .filter(([provider, adapter]) => {
          if (apiKeyOverrides[provider]) return true;
          if (provider === "groq") return Boolean(config.groq?.apiKey);
          if (provider === "gemini") return Boolean(config.gemini?.apiKey);
          if (provider === "openai") return Boolean(config.openai?.apiKey);
          return false;
        })
        .map(([provider]) => provider);
    }
  };
}
