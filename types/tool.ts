/** Broad grouping for discovery/UI purposes. Kept small and general on purpose — new categories are cheap to add, but every existing tool must fit one. */
export type ToolCategory =
  | "desktop"
  | "browser"
  | "files"
  | "system"
  | "business"
  | "ai"
  | "utility";

/** What kind of access a tool needs. "none" means it only touches in-app state. */
export type ToolPermission = "none" | "read" | "write" | "system" | "network";

/** How much trust a tool requires before it should be allowed to run unattended. */
export type ToolSafetyLevel = "safe" | "caution" | "dangerous";

export interface ToolParameter {
  name: string;
  type: "string" | "number" | "boolean";
  required: boolean;
  description: string;
}

/** Everything needed to discover, describe, and validate a tool without running it. */
export interface ToolMetadata {
  name: string;
  description: string;
  category: ToolCategory;
  permission: ToolPermission;
  safetyLevel: ToolSafetyLevel;
  parameters: ToolParameter[];
}

/** A request to run a tool by name, with optional arguments. */
export interface ToolRequest {
  name: string;
  args?: Record<string, unknown>;
}

/** What a tool run always resolves to — never a thrown exception past the Executor boundary. */
export interface ToolResponse {
  success: boolean;
  message?: string;
  data?: unknown;
}

/** A single registrable capability: its metadata, plus the function that runs it. */
export interface Tool {
  metadata: ToolMetadata;
  run: (args?: Record<string, unknown>) => ToolResponse | Promise<ToolResponse>;
}
