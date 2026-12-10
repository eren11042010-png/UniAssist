export function classifyIntent(message, options = {}) {
  const text = String(message || "").trim();
  const lower = text.toLowerCase();
  const intentHint = options.endpointIntent;
  const patterns = {
    screenshot: /\bscreenshot\b|screen (?:पर|में|dekhao|show)|इस स्क्रीन|इस screen|vision|image/i,
    coding: /\b(code|coding|javascript|python|react|api|bug|compile|debug)\b|कोड|बग/i,
    voice: /\bvoice|speech|microphone|speak|आवाज़|माइक्रोफोन|बोल/i,
    browserAction: /\b(click|fill|submit|book|purchase|buy|send|upload|download|open|navigate)\b|कर दो|भर दो|क्लिक|सबमिट|भेज दो|खोलो|खरीद|डाउनलोड|अपलोड/i,
    research: /\bresearch\b|current (?:information|facts|news|price)|latest|latest news|verify|स्रोत|ताज़ा|वेरिफ/i,
    taskPlanning: /\b(plan|steps|how (?:do|can)|workflow|organize|guide)\b|plan बनाओ|task|योजना|स्टेप|कैसे करना|शुरुआत/i,
    website: /\b(this (?:page|website)|page|website|button|link|form|field|element|drawer|tab)\b|इस पेज|इस वेबसाइट|बटन|लिंक|फॉर्म/i,
    clarification: /\b(?:what|which|who|where|how)\b.*\?/i
  };

  let intent = "general";
  let confidence = "likely";
  if (intentHint === "vision" || patterns.screenshot.test(text)) {
    intent = "screenshot";
  } else if (patterns.browserAction.test(text)) {
    intent = "browser_action";
  } else if (patterns.research.test(text)) {
    intent = "research";
  } else if (patterns.voice.test(text)) {
    intent = "voice";
  } else if (patterns.coding.test(text)) {
    intent = "coding";
  } else if (patterns.taskPlanning.test(text)) {
    intent = "task_planning";
  } else if (patterns.website.test(text)) {
    intent = "website";
  } else if (patterns.clarification.test(text) || lower.length < 3) {
    intent = "clarification";
  }

  const browserMeaningful = intent === "browser_action";
  return {
    intent,
    confidence,
    browserActionRequested: browserMeaningful,
    approvalRequired: browserMeaningful,
    requiresExternalResearch: intent === "research"
  };
}
