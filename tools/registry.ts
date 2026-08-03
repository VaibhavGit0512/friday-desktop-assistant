import type { Tool, ToolMetadata } from "@/types/tool";
import type { ToolResult } from "@/types/brain";
import { ToolExecutor } from "./executor";

/**
 * Central registry: registration, lookup, metadata, and discovery.
 * Execution is delegated to ToolExecutor — kept as a separate concern so
 * validation/error-handling logic exists once, not per tool or per call site.
 *
 * Public execute() signature is unchanged from Phase 5 on purpose: the Brain
 * (brain/engine.ts) calls it exactly the same way regardless of how many
 * tools are registered behind it, or how they're implemented.
 */
export class ToolRegistry {
  private tools = new Map<string, Tool>();
  private executor = new ToolExecutor();

  register(tool: Tool) {
    if (this.tools.has(tool.metadata.name)) {
      console.warn(`Tool "${tool.metadata.name}" is already registered — overwriting.`);
    }
    this.tools.set(tool.metadata.name, tool);
  }

  has(name: string): boolean {
    return this.tools.has(name);
  }

  /** Metadata for every registered tool — for discovery/introspection by future callers. */
  list(): ToolMetadata[] {
    return [...this.tools.values()].map((tool) => tool.metadata);
  }

  async execute(name: string, args?: Record<string, unknown>): Promise<ToolResult> {
    const tool = this.tools.get(name);
    if (!tool) {
      return { success: false, message: `No tool registered for "${name}".` };
    }
    return this.executor.run(tool, { name, args });
  }
}
