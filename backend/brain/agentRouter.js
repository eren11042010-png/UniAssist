export function routeAgent(intentResult, endpointIntent) {
  if (endpointIntent === "vision" || intentResult.intent === "screenshot") {
    return { agent: "vision", implemented: true, capability: "vision" };
  }
  if (intentResult.intent === "task_planning" || endpointIntent === "plan") {
    return { agent: "planner", implemented: true, capability: "chat" };
  }
  if (intentResult.intent === "browser_action") {
    return { agent: "browser", implemented: false, capability: "planning-only" };
  }
  if (intentResult.intent === "research") {
    return { agent: "research", implemented: false, capability: "not-available" };
  }
  if (intentResult.intent === "coding") {
    return { agent: "coding", implemented: false, capability: "chat" };
  }
  if (intentResult.intent === "voice") {
    return { agent: "voice", implemented: false, capability: "not-available" };
  }
  return { agent: "chat", implemented: true, capability: "chat" };
}
