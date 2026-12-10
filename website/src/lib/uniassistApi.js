function resolveApiUrl(explicitUrl) {
  if (explicitUrl) return explicitUrl.replace(/\/+$/, "");
  const configured = import.meta.env?.VITE_UNIASSIST_API_URL;
  if (configured) return configured.replace(/\/+$/, "");
  if (typeof window !== "undefined" && window.Capacitor?.isNativePlatform?.()) {
    return "https://uniassist-backend-icxo.onrender.com";
  }
  if (typeof window !== "undefined" && window.location.protocol === "https:") {
    return "";
  }
  return "http://127.0.0.1:3000";
}

async function postJson(path, body, apiUrl) {
  const baseUrl = resolveApiUrl(apiUrl);
  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      typeof data.error === "string"
        ? data.error
        : "UniAssist request failed."
    );
    error.status = response.status;
    throw error;
  }
  return data;
}

export function sendChatRequest(body, apiUrl) {
  return postJson("/chat", body, apiUrl);
}

export function sendPlanRequest(body, apiUrl) {
  return postJson("/plan", body, apiUrl);
}

export function sendVisionRequest(body, apiUrl) {
  return postJson("/vision", body, apiUrl);
}
