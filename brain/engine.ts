import type { Intent } from "@/types/intent";
import type { BrainContext, BrainResponse } from "@/types/brain";
import type { ToolRegistry } from "@/tools/registry";
import { decide } from "./reasoning";

/**
 * Sits between the Command Router and everything downstream (Tools, Memory,
 * and eventually a real reasoning model). Has no knowledge of the UI, the
 * scene, or the DOM — it only knows Intents, Tools, and Context.
 */
export class BrainEngine {
  constructor(private tools: ToolRegistry) {}

  async process(intent: Intent, context: BrainContext): Promise<BrainResponse> {
    const decision = decide(intent, context);

    if (decision.toolCall) {
      const result = await this.tools.execute(decision.toolCall.name, decision.toolCall.args);
      if (!result.success) {
        return { reply: result.message ?? "I couldn't do that.", toolCall: decision.toolCall };
      }
    }

    return decision;
  }
}
