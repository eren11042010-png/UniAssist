import test from "node:test";
import assert from "node:assert/strict";
import { sendChatRequest, sendPlanRequest, sendVisionRequest } from "../src/lib/uniassistApi.js";

function installFetchMock(result) {
  globalThis.fetch = async (url, options) => {
    globalThis.__uniassistFetch = { url, options };
    return {
      ok: true,
      status: 200,
      json: async () => result
    };
  };
}

test("chat API client sends provider contract to configured HTTPS backend", async () => {
  installFetchMock({ reply: "Answer", status: "ok" });
  const result = await sendChatRequest({
    message: "Hello",
    provider: "groq",
    model: "openai/gpt-oss-20b"
  }, "https://api.example.com");
  assert.equal(result.reply, "Answer");
  assert.equal(globalThis.__uniassistFetch.url, "https://api.example.com/chat");
  assert.equal(globalThis.__uniassistFetch.options.method, "POST");
});

test("plan and vision API calls use existing endpoints", async () => {
  installFetchMock({ plan: "A plan" });
  await sendPlanRequest({ task: "Plan this" }, "https://api.example.com");
  assert.equal(globalThis.__uniassistFetch.url, "https://api.example.com/plan");

  installFetchMock({ analysis: "Screenshot analysis" });
  await sendVisionRequest({
    question: "What is visible?",
    imageData: "data:image/png;base64,aGVsbG8="
  }, "https://api.example.com");
  assert.equal(globalThis.__uniassistFetch.url, "https://api.example.com/vision");
});

test("API client returns normalized HTTP errors", async () => {
  globalThis.fetch = async () => ({
    ok: false,
    status: 400,
    json: async () => ({ error: "Please enter a message." })
  });
  await assert.rejects(
    () => sendChatRequest({}, "https://api.example.com"),
    error => error.status === 400 && error.message === "Please enter a message."
  );
});
