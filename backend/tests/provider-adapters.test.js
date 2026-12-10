import test from "node:test";
import assert from "node:assert/strict";
import { GroqAdapter } from "../providers/groq-adapter.js";
import { GeminiAdapter } from "../providers/gemini-adapter.js";
import { OpenAIAdapter } from "../providers/openai-adapter.js";
import { createProviderRegistry } from "../providers/provider-registry.js";

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body
  };
}

test("Groq adapter returns a mocked chat response", async () => {
  const adapter = new GroqAdapter({
    fetchImpl: async () => jsonResponse(200, {
      choices: [{ message: { content: "Groq answer" } }]
    }),
    timeoutMs: 100
  });
  const answer = await adapter.chat({
    message: "Hello",
    model: "openai/gpt-oss-20b",
    apiKey: "test-groq-key"
  });
  assert.equal(answer, "Groq answer");
});

test("Gemini adapter returns a mocked chat response", async () => {
  const adapter = new GeminiAdapter({
    fetchImpl: async () => jsonResponse(200, {
      candidates: [{ content: { parts: [{ text: "Gemini answer" }] } }]
    }),
    timeoutMs: 100
  });
  const answer = await adapter.chat({
    message: "Hello",
    model: "gemini-2.0-flash",
    apiKey: "test-gemini-key"
  });
  assert.equal(answer, "Gemini answer");
});

test("OpenAI adapter returns a mocked plan response", async () => {
  const adapter = new OpenAIAdapter({
    fetchImpl: async () => jsonResponse(200, {
      choices: [{ message: { content: "OpenAI plan" } }]
    }),
    timeoutMs: 100
  });
  const answer = await adapter.plan({
    message: "Plan this",
    model: "gpt-4o-mini",
    apiKey: "test-openai-key"
  });
  assert.equal(answer, "OpenAI plan");
});

test("all vision adapters accept a valid screenshot context", async () => {
  const screenshot = "data:image/png;base64,aGVsbG8=";
  const groq = new GroqAdapter({
    fetchImpl: async () => jsonResponse(200, {
      choices: [{ message: { content: "Groq vision" } }]
    })
  });
  const gemini = new GeminiAdapter({
    fetchImpl: async () => jsonResponse(200, {
      candidates: [{ content: { parts: [{ text: "Gemini vision" }] } }]
    })
  });
  const openai = new OpenAIAdapter({
    fetchImpl: async () => jsonResponse(200, {
      choices: [{ message: { content: "OpenAI vision" } }]
    })
  });

  assert.equal(await groq.vision({
    message: "What is visible?", model: "qwen/qwen3.8-27b",
    screenshotContext: screenshot, apiKey: "test-key"
  }), "Groq vision");
  assert.equal(await gemini.vision({
    message: "What is visible?", model: "gemini-2.0-flash",
    screenshotContext: screenshot, apiKey: "test-key"
  }), "Gemini vision");
  assert.equal(await openai.vision({
    message: "What is visible?", model: "gpt-4o-mini",
    screenshotContext: screenshot, apiKey: "test-key"
  }), "OpenAI vision");
});

test("missing API keys are normalized", async () => {
  await assert.rejects(
    () => new GroqAdapter().chat({
      message: "Hello",
      model: "openai/gpt-oss-20b"
    }),
    error => error.code === "missing_api_key"
  );
  await assert.rejects(
    () => new GeminiAdapter().chat({
      message: "Hello",
      model: "gemini-2.0-flash"
    }),
    error => error.code === "missing_api_key"
  );
  await assert.rejects(
    () => new OpenAIAdapter().chat({
      message: "Hello",
      model: "gpt-4o-mini"
    }),
    error => error.code === "missing_api_key"
  );
});

test("unsupported models and capabilities are rejected", () => {
  const groq = new GroqAdapter();
  const gemini = new GeminiAdapter();
  const openai = new OpenAIAdapter();
  assert.equal(groq.supportsModel("unknown-model", "chat"), false);
  assert.equal(gemini.supportsModel("text-only-model", "chat"), false);
  assert.equal(openai.supportsModel("dall-e-3", "chat"), false);
  assert.equal(openai.supportsModel("gpt-3.5-turbo", "vision"), false);
});

test("provider failures are normalized", async () => {
  const adapter = new OpenAIAdapter({
    fetchImpl: async () => jsonResponse(401, { error: "Unauthorized" })
  });
  await assert.rejects(
    () => adapter.chat({
      message: "Hello",
      model: "gpt-4o-mini",
      apiKey: "invalid-key"
    }),
    error => error.code === "provider_error" || error.code === "invalid_api_key"
  );
});

test("provider timeouts are normalized", async () => {
  const adapter = new GeminiAdapter({
    fetchImpl: () => new Promise(() => {}),
    timeoutMs: 10
  });
  await assert.rejects(
    () => adapter.chat({
      message: "Hello",
      model: "gemini-2.0-flash",
      apiKey: "test-key"
    }),
    error => error.code === "provider_timeout" || error.timeout === true
  );
});

test("registry exposes all providers and validates capabilities", () => {
  const registry = createProviderRegistry({
    groq: { apiKey: "" },
    gemini: { apiKey: "" },
    openai: { apiKey: "" }
  });

  test("request API key overrides the adapter environment key without disclosure", async () => {
    const adapter = new OpenAIAdapter({
      apiKey: "environment-key",
      fetchImpl: async (_url, options) => {
        assert.match(options.headers.Authorization, /^Bearer /);
        const authorization = options.headers.Authorization;
        assert.equal(authorization.endsWith("override-key"), true);
        assert.equal(authorization.includes("environment-key"), false);
        return jsonResponse(200, {
          choices: [{ message: { content: "Override used" } }]
        });
      }
    });

    const answer = await adapter.chat({
      message: "Hello",
      model: "gpt-4o-mini",
      apiKey: "override-key"
    });
    assert.equal(answer, "Override used");
  });
  assert.equal(registry.get("groq").id, "groq");
  assert.equal(registry.get("gemini").id, "gemini");
  assert.equal(registry.get("openai").id, "openai");
  assert.equal(registry.validate("openai", "gpt-4o-mini", "chat"), true);
  assert.throws(
    () => registry.validate("openai", "gpt-3.5-turbo", "vision"),
    error => error.code === "unsupported_model"
  );
});
