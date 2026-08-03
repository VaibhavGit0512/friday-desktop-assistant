import type { Intent } from "./intent";

/** What the Brain receives from the Command Router. */
export interface BrainRequest {
  intent: Intent;
}

/** What the Brain returns — a reply to speak, and optionally a tool to run. */
export interface BrainResponse {
  reply: string;
  toolCall?: {
    name: string;
    args?: Record<string, unknown>;
  };
}

/**
 * Short-term conversational context only. No persistence, no database —
 * this resets on page reload. Long-term memory is a later, separate phase
 * and will extend (not replace) this shape.
 */
export interface MemoryContext {
  previousCommand: string | null;
  previousResponse: string | null;
  /** Recent turns, most recent last, capped to a small rolling window. */
  conversation: { command: string; response: string }[];
}

/** Everything the reasoning layer has available when deciding a response. */
export interface BrainContext {
  memory: MemoryContext;
}

/** Result of running a tool — success/failure plus an optional human-readable message. */
export interface ToolResult {
  success: boolean;
  message?: string;
  data?: unknown;
}
