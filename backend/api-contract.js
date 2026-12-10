const VALID_PROVIDERS = new Set(["groq", "gemini", "openai"]);
const VALID_INTENTS = new Set([
  "chat",
  "plan",
  "vision",
  "general",
  "website",
  "screenshot",
  "research",
  "task_planning",
  "browser_action",
  "clarification",
  "coding",
  "voice",
  "unknown"
]);

function cleanText(value, limit) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, limit);
}

function prepareObject(value, limit) {
  if (typeof value === "string") return value.slice(0, limit);
  if (value == null) return "";
  try {
    return JSON.stringify(value).slice(0, limit);
  } catch {
    return "";
  }
}

export function validateRequest(body = {}, options = {}) {
  const intent = options.intent || "chat";
  const messageValue = typeof body.message === "string"
    ? body.message
    : typeof body.task === "string"
      ? body.task
      : typeof body.question === "string"
        ? body.question
        : options.defaultMessage || "";
  const message = cleanText(messageValue, 4000);
  if (!message) {
    const error = new Error(
      intent === "vision"
        ? "Please enter a screenshot question."
        : "Please enter a message."
    );
    error.statusCode = 400;
    throw error;
  }

  const provider = cleanText(body.provider || "groq", 40).toLowerCase();
  if (!VALID_PROVIDERS.has(provider)) {
    const error = new Error("Unsupported provider.");
    error.statusCode = 400;
    throw error;
  }

  const providerDefaults = options.defaultModels?.[provider];
  const model = cleanText(
    body.model ||
      (intent === "vision"
        ? providerDefaults?.vision || options.defaultVisionModel
        : providerDefaults?.chat || options.defaultChatModel),
    160
  );
  if (!model) {
    const error = new Error("A model is required.");
    error.statusCode = 400;
    throw error;
  }

  const apiKey = cleanText(body.apiKey || body.api_key || "", 512);

  const conversationContext = Array.isArray(body.conversationContext)
    ? body.conversationContext
    : Array.isArray(body.history)
      ? body.history
      : [];
  const safeHistory = conversationContext
    .filter(item =>
      item &&
      ["user", "assistant"].includes(item.role) &&
      typeof item.content === "string"
    )
    .slice(-10)
    .map(item => ({
      role: item.role,
      content: cleanText(item.content, 2500)
    }))
    .filter(item => item.content);

  let screenshotContext = body.screenshotContext ?? body.imageData ?? null;
  if (typeof screenshotContext === "string") {
    screenshotContext = cleanText(screenshotContext, 7 * 1024 * 1024);
  } else if (screenshotContext && typeof screenshotContext === "object") {
    screenshotContext = prepareObject(screenshotContext, 7 * 1024 * 1024);
  } else {
    screenshotContext = null;
  }

  return {
    message,
    provider,
    model,
    apiKey,
    conversationContext: safeHistory,
    pageContext: prepareObject(body.pageContext, 12000),
    screenshotContext
  };
}

export function normalizeResponse({
  status = "ok",
  intent = "unknown",
  agent = "uniassist",
  message = "",
  plan = null,
  requiredInformation = [],
  approvalRequired = false,
  result = null,
  error = null
} = {}) {
  const safeIntent = VALID_INTENTS.has(intent) ? intent : "unknown";
  return {
    status: cleanText(status, 40) || "ok",
    intent: safeIntent,
    agent: cleanText(agent, 80) || "uniassist",
    message: typeof message === "string" ? message.slice(0, 12000) : "",
    plan: plan == null ? null : typeof plan === "string" ? plan.slice(0, 12000) : plan,
    required_information: Array.isArray(requiredInformation)
      ? requiredInformation
          .filter(item => typeof item === "string")
          .slice(0, 20)
          .map(item => item.slice(0, 500))
      : [],
    approval_required: Boolean(approvalRequired),
    result: result == null ? null : result,
    error: error == null ? null : typeof error === "string" ? error.slice(0, 1000) : error
  };
}
