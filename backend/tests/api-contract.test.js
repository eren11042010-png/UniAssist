import test from "node:test";
import assert from "node:assert/strict";
import { normalizeResponse, validateRequest } from "../api-contract.js";

test("validates a common chat request", () => {
  const request = validateRequest({
    message: "Explain this page",
    provider: "groq",
    model: "openai/gpt-oss-20b",
    conversationContext: [
      { role: "user", content: "Hello" },
      { role: "assistant", content: "Hi" },
      { role: "system", content: "Not allowed" }
    ],
    pageContext: { title: "Example", elements: [] }
  }, { intent: "chat", defaultChatModel: "openai/gpt-oss-20b" });

  assert.equal(request.message, "Explain this page");
  assert.equal(request.provider, "groq");
  assert.equal(request.model, "openai/gpt-oss-20b");
  assert.equal(request.conversationContext.length, 2);
  assert.match(request.pageContext, /Example/);
  assert.equal(request.screenshotContext, null);
});

test("accepts legacy chat fields", () => {
  const request = validateRequest({
    message: "Continue",
    history: [{ role: "user", content: "Previous" }],
    pageContext: "Legacy page context"
  }, { intent: "chat", defaultChatModel: "openai/gpt-oss-20b" });

  assert.equal(request.conversationContext.length, 1);
  assert.equal(request.pageContext, "Legacy page context");
});

test("accepts Gemini and OpenAI provider requests without exposing keys", () => {
  for (const provider of ["gemini", "openai"]) {
    const request = validateRequest({
      message: "Hello",
      provider,
      model: provider === "gemini" ? "gemini-2.0-flash" : "gpt-4o-mini",
      apiKey: "test-user-key"
    }, { intent: "chat", defaultChatModel: "test-model" });

    assert.equal(request.provider, provider);
    assert.equal(request.apiKey, "test-user-key");
  }

  const response = normalizeResponse({
    status: "ok",
    intent: "chat",
    message: "Safe",
    result: { provider: "gemini", model: "gemini-2.0-flash" }
  });
  assert.equal(JSON.stringify(response).includes("test-user-key"), false);
});

test("rejects missing messages", () => {
  assert.throws(
    () => validateRequest({}, { intent: "chat", defaultChatModel: "test-model" }),
    error => error.statusCode === 400
  );
});

test("rejects unsupported providers", () => {
  assert.throws(
    () => validateRequest({
      message: "Hello",
      provider: "anthropic"
    }, { intent: "chat", defaultChatModel: "test-model" }),
    error => error.statusCode === 400
  );
});

test("allows the legacy vision default question", () => {
  const request = validateRequest({
    imageData: "data:image/png;base64,aGVsbG8="
  }, {
    intent: "vision",
    defaultVisionModel: "test-vision",
    defaultMessage: "Give me a short overview of this screen."
  });

  assert.equal(request.message, "Give me a short overview of this screen.");
  assert.equal(request.screenshotContext, "data:image/png;base64,aGVsbG8=");
});

test("bounds conversation history", () => {
  const request = validateRequest({
    message: "Hello",
    conversationContext: Array.from({ length: 30 }, (_, index) => ({
      role: "user",
      content: `Message ${index}`
    }))
  }, { intent: "chat", defaultChatModel: "test-model" });

  assert.equal(request.conversationContext.length, 10);
});

test("normalizes all response fields", () => {
  const response = normalizeResponse({
    status: "ok",
    intent: "plan",
    agent: "uniassist",
    message: "A plan",
    plan: "Step 1",
    requiredInformation: ["Account type"],
    approvalRequired: true,
    result: { provider: "groq", model: "test-model" }
  });

  assert.deepEqual(response, {
    status: "ok",
    intent: "plan",
    agent: "uniassist",
    message: "A plan",
    plan: "Step 1",
    required_information: ["Account type"],
    approval_required: true,
    result: { provider: "groq", model: "test-model" },
    error: null
  });
});

test("normalizes unknown intent and error responses", () => {
  const response = normalizeResponse({
    status: "error",
    intent: "not-real",
    message: "",
    error: "Failed"
  });

  assert.equal(response.status, "error");
  assert.equal(response.intent, "unknown");
  assert.equal(response.error, "Failed");
  assert.equal(response.approval_required, false);
});
