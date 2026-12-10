export function createStructuredPlan({ message, pageContext = "", intentResult }) {
  const text = String(message || "").trim();
  const lower = text.toLowerCase();
  const missingInformation = [];
  const browserAction = intentResult?.approvalRequired === true;

  if (!text) missingInformation.push("Task goal");
  if (browserAction && !pageContext) missingInformation.push("Current page target");
  if (/fill|search|send|apply|book|purchase|buy|भर|भेज|खोल/i.test(text) && !lower.includes("details")) {
    if (!/account|name|email|phone|address|date|search term/i.test(lower)) {
      missingInformation.push("Required task details");
    }
  }

  const goal = text || "Complete the requested task";
  const steps = [
    { step: 1, action: "Confirm the exact goal.", approvalRequired: false },
    { step: 2, action: "Verify relevant webpage context and target.", approvalRequired: false },
    { step: 3, action: "Collect any missing approved details.", approvalRequired: false },
    { step: 4, action: "Explain the intended website action.", approvalRequired: browserAction },
    { step: 5, action: "Wait for explicit approval before any meaningful action.", approvalRequired: browserAction },
    { step: 6, action: "Verify the result and report success or failure.", approvalRequired: false }
  ];

  return {
    goal,
    steps,
    missingInformation: [...new Set(missingInformation)],
    approvalRequired: browserAction,
    executed: false
  };
}
