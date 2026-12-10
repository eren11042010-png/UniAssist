import dotenv from "dotenv";

dotenv.config();

const DEFAULT_CHAT_MODEL = "openai/gpt-oss-20b";
const DEFAULT_VISION_MODEL = "qwen/qwen3.8-27b";
const DEFAULT_HOST = "0.0.0.0";
const DEFAULT_PORT = 3000;
const DEFAULT_MAX_BODY_MB = 8;
const DEFAULT_PROVIDER_TIMEOUT_MS = 30000;

function listFromEnvironment(value) {
  if (!value) return [];
  return value
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);
}

export const backendConfig = Object.freeze({
  host: process.env.HOST || DEFAULT_HOST,
  port: Number.parseInt(process.env.PORT || "", 10) || DEFAULT_PORT,
  maxBodyMb: Number.parseInt(process.env.MAX_BODY_MB || "", 10) || DEFAULT_MAX_BODY_MB,
  providerTimeoutMs: Number.parseInt(process.env.PROVIDER_TIMEOUT_MS || "", 10) || DEFAULT_PROVIDER_TIMEOUT_MS,
  corsOrigins: listFromEnvironment(process.env.CORS_ORIGINS),
  groq: Object.freeze({
    apiKey: process.env.GROQ_API_KEY || "",
    chatModel: process.env.GROQ_CHAT_MODEL || DEFAULT_CHAT_MODEL,
    visionModel: process.env.GROQ_VISION_MODEL || DEFAULT_VISION_MODEL
  }),
  gemini: Object.freeze({
    apiKey: process.env.GEMINI_API_KEY || "",
    chatModel: process.env.GEMINI_CHAT_MODEL || "gemini-2.0-flash",
    visionModel: process.env.GEMINI_VISION_MODEL || "gemini-2.0-flash"
  }),
  openai: Object.freeze({
    apiKey: process.env.OPENAI_API_KEY || "",
    chatModel: process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini",
    visionModel: process.env.OPENAI_VISION_MODEL || "gpt-4o-mini"
  }),
  aiConfigured: Boolean(
    process.env.GROQ_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.OPENAI_API_KEY
  )
});
