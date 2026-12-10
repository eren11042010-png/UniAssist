import { classifyIntent } from "./intentEngine.js";
import { assembleContext } from "./contextEngine.js";
import { routeAgent } from "./agentRouter.js";
import { createStructuredPlan } from "./planner.js";
import { successResponse, clarificationResponse } from "./responseEngine.js";

export function createBrain({ providerRegistry }) {
  return {
    async execute({
      request,
      endpointIntent = "chat",
      systemPrompt = "",
      legacyResultKey = null
    }) {
      const intentResult = classifyIntent(request.message, { endpointIntent });
      if (endpointIntent === "vision") intentResult.intent = "screenshot";
      if (endpointIntent === "plan") {
        intentResult.intent = "task_planning";
        if (/fill|submit|click|send|upload|download|purchase|buy|भर|भेज|क्लिक/i.test(request.message)) {
          intentResult.approvalRequired = true;
          intentResult.browserActionRequested = true;
        }
      }

      const context = assembleContext({
        message: request.message,
        conversationContext: request.conversationContext,
        pageContext: request.pageContext,
        screenshotContext: request.screenshotContext
      });
      const route = routeAgent(intentResult, endpointIntent);
      const promptContext = [
        systemPrompt,
        "",
        "CONTEXT BOUNDARY:",
        context.promptContext
      ].filter(Boolean).join("\n");

      if (!route.implemented) {
        const placeholderMessage =
          route.agent === "research"
            ? "External research is not available in this phase. I can use the current webpage context only."
            : route.agent === "coding"
              ? "Coding assistance is not implemented as a dedicated agent in this phase. I cannot provide a verified coding workflow beyond the general chat capability."
              : route.agent === "voice"
                ? "Voice processing is not implemented in this backend phase. Text-only chat is available."
                : "Browser actions are not implemented in this phase. I can prepare a plan, but cannot execute actions.";
        const approvalRequired =
          route.agent === "browser" ? false : false;
        const response = clarificationResponse({
          intent: endpointIntent === "plan" ? "plan" : intentResult.intent,
          agent: route.agent,
          message: placeholderMessage,
          requiredInformation: route.agent === "browser" ? [] : [],
          approvalRequired,
          result: { implemented: false, agent: route.agent, executed: false }
        });
        if (legacyResultKey) response[legacyResultKey] = placeholderMessage;
        return response;
      }

      let structuredPlan = null;
      if (endpointIntent === "plan" || intentResult.intent === "task_planning") {
        structuredPlan = createStructuredPlan({
          message: context.message,
          pageContext: context.pageText,
          intentResult
        });
        if (structuredPlan.missingInformation.length) {
          return clarificationResponse({
            intent: "plan",
            agent: "planner",
            message: `I need one more detail: ${structuredPlan.missingInformation[0]}.`,
            requiredInformation: structuredPlan.missingInformation,
            approvalRequired: false,
            result: { plan: structuredPlan, executed: false }
          });
        }
      }

      providerRegistry.validate(request.provider, request.model, route.capability);
      const adapter = providerRegistry.get(request.provider);
      let generated;
      if (route.agent === "vision") {
        generated = await adapter.vision({
          message: context.message,
          model: request.model,
          apiKey: request.apiKey,
          screenshotContext: context.screenshotContext,
          pageContext: context.pageText,
          systemPrompt: promptContext,
          promptContext
        });
      } else if (structuredPlan) {
        generated = await adapter.plan({
          message: context.message,
          model: request.model,
          apiKey: request.apiKey,
          conversationContext: context.history,
          pageContext: context.pageText,
          systemPrompt: promptContext,
          promptContext
        });
      } else {
        generated = await adapter.chat({
          message: context.message,
          model: request.model,
          apiKey: request.apiKey,
          conversationContext: context.history,
          pageContext: context.pageText,
          systemPrompt: promptContext,
          promptContext
        });
      }

      if (!generated) {
        throw new Error("Provider returned an empty response.");
      }

      return successResponse({
        intent: endpointIntent === "vision"
          ? "vision"
          : endpointIntent === "plan"
            ? "plan"
            : intentResult.intent,
        agent: route.agent,
        message: generated,
        plan: structuredPlan ? generated : null,
        requiredInformation: structuredPlan?.missingInformation || [],
        approvalRequired: structuredPlan?.approvalRequired || intentResult.approvalRequired,
        result: {
          provider: request.provider,
          model: request.model,
          structuredPlan: structuredPlan || null
        }
      });
    },
    classify(message, options) {
      return classifyIntent(message, options);
    },
    assembleContext,
    routeAgent,
    createPlan(message, pageContext, intentResult) {
      return createStructuredPlan({ message, pageContext, intentResult });
    }
  };
}
