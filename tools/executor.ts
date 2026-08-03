import type { Tool, ToolRequest, ToolResponse } from "@/types/tool";

/**
 * Dedicated execution layer. The Registry only knows how to find a tool;
 * this is the only place that actually invokes one, so validation and
 * error-handling exist in exactly one place no matter how many tools exist.
 */
export class ToolExecutor {
  async run(tool: Tool, request: ToolRequest): Promise<ToolResponse> {
    const missing = tool.metadata.parameters
      .filter((param) => param.required && request.args?.[param.name] === undefined)
      .map((param) => param.name);

    if (missing.length > 0) {
      return {
        success: false,
        message: `Missing required parameter(s): ${missing.join(", ")}`,
      };
    }

    try {
      return await tool.run(request.args);
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : "Tool execution failed.",
      };
    }
  }
}
