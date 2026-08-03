import type { MemoryContext } from "@/types/brain";

const HISTORY_LIMIT = 5;

/**
 * In-memory only. Long-term/persistent memory is explicitly a later phase —
 * when it arrives, it should produce the same MemoryContext shape so nothing
 * that reads from MemoryStore today has to change.
 */
export class MemoryStore {
  private previousCommand: string | null = null;
  private previousResponse: string | null = null;
  private conversation: { command: string; response: string }[] = [];

  /** Record a completed command/response turn. */
  record(command: string, response: string) {
    this.previousCommand = command;
    this.previousResponse = response;
    this.conversation.push({ command, response });
    if (this.conversation.length > HISTORY_LIMIT) {
      this.conversation.shift();
    }
  }

  /** Snapshot of current context for the Brain to read. */
  getContext(): MemoryContext {
    return {
      previousCommand: this.previousCommand,
      previousResponse: this.previousResponse,
      conversation: [...this.conversation],
    };
  }
}
