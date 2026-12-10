import { normalizeResponse } from "../api-contract.js";

export function successResponse({ intent, agent, message, plan = null, requiredInformation = [], approvalRequired = false, result = null }) {
  return normalizeResponse({
    status: "ok",
    intent,
    agent,
    message,
    plan,
    requiredInformation,
    approvalRequired,
    result
  });
}

export function clarificationResponse({ intent, agent = "uniassist", message, plan = null, requiredInformation = [], approvalRequired = false, result = null }) {
  return normalizeResponse({
    status: "clarification",
    intent,
    agent,
    message,
    plan,
    requiredInformation,
    approvalRequired,
    result
  });
}

export function errorResponse({ intent = "unknown", agent = "uniassist", error, result = null }) {
  return normalizeResponse({
    status: "error",
    intent,
    agent,
    error,
    result
  });
}
