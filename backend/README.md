# UniAssist Backend

## Provider configuration

The backend supports Groq, Gemini and OpenAI through the same request contract.
Configure shared/server credentials with environment variables:

- `GROQ_API_KEY`
- `GEMINI_API_KEY`
- `OPENAI_API_KEY`

Users may also send a provider key in the `apiKey` or `api_key` request field.
The backend keeps request keys in memory only for the active provider call and does
not persist or return them.

## BYOK trust limitations

Sending a personal API key to a shared backend requires HTTPS and trust in the
backend operator. Request handlers must process keys in memory and must not log,
cache or store them. Browser storage is not a secure vault. A future PWA or
extension may instead call supported providers directly, subject to provider
CORS support and the browser's local secret-storage limitations.
