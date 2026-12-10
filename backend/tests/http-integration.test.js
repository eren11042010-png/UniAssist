import test from "node:test";
import assert from "node:assert/strict";
import { app } from "../server.js";

async function withServer(run) {
  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

async function postJson(baseUrl, endpoint, body) {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return { response, body: await response.json().catch(() => ({})) };
}

test("POST /chat validates requests and preserves normalized compatibility", async () => {
  await withServer(async baseUrl => {
    const missing = await postJson(baseUrl, "/chat", {});
    assert.equal(missing.response.status, 400);
    assert.equal(missing.body.status, "error");

    const unsupported = await postJson(baseUrl, "/chat", {
      message: "Hello",
      provider: "anthropic",
      model: "test"
    });
    assert.equal(unsupported.response.status, 400);
    assert.equal(unsupported.body.intent, "chat");
  });
});

test("POST /plan returns missing-information clarification before provider execution", async () => {
  await withServer(async baseUrl => {
    const result = await postJson(baseUrl, "/plan", {
      task: "Fill this form",
      provider: "groq",
      model: "openai/gpt-oss-20b",
      pageContext: "{}"
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.status, "clarification");
    assert.equal(typeof result.body.plan, "string");
  });
});

test("POST /vision rejects malformed screenshot input", async () => {
  await withServer(async baseUrl => {
    const missing = await postJson(baseUrl, "/vision", {
      question: "What is visible?",
      provider: "groq"
    });
    assert.equal(missing.response.status, 400);
    assert.equal(missing.body.intent, "vision");

    const malformed = await postJson(baseUrl, "/vision", {
      question: "What is visible?",
      provider: "groq",
      model: "qwen/qwen3.8-27b",
      imageData: "not-an-image",
      pageContext: "Title: Example"
    });
    assert.equal(malformed.response.status, 400);
  });
});
