export class ProviderError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = "ProviderError";
    this.statusCode = options.statusCode || 502;
    this.code = options.code || "provider_error";
    this.timeout = Boolean(options.timeout);
  }
}

export function normalizeProviderError(error, provider) {
  if (error instanceof ProviderError) return error;
  if (error?.name === "AbortError") {
    return new ProviderError("The provider request timed out.", {
      code: "provider_timeout",
      timeout: true
    });
  }

  const status = error?.status || error?.statusCode;
  const message = typeof error?.message === "string" ? error.message : "Provider request failed.";
  const code = status === 401 || status === 403
    ? "invalid_api_key"
    : status === 429
      ? "provider_rate_limit"
      : "provider_error";

  return new ProviderError(
    status === 401 || status === 403
      ? `The ${provider} API key is invalid or missing.`
      : status === 429
        ? `The ${provider} provider is rate limited.`
        : `${provider} provider request failed.`,
    { statusCode: status >= 400 && status < 600 ? status : 502, code }
  );
}

export async function withTimeout(operation, timeoutMs = 30000) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error("The provider request timed out.");
      error.name = "AbortError";
      reject(error);
    }, timeoutMs);
  });
  try {
    return await Promise.race([operation, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
