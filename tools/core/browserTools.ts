import type { Tool } from "@/types/tool";

export const openUrlTool: Tool = {
  metadata: {
    name: "openUrl",
    description: "Open a URL in a new browser tab.",
    category: "browser",
    permission: "network",
    safetyLevel: "caution",
    parameters: [
      { name: "url", type: "string", required: true, description: "The URL to open." },
    ],
  },
  run: (args) => {
    const url = String(args?.url ?? "");

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return { success: false, message: `"${url}" is not a valid URL.` };
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { success: false, message: "Only http/https URLs can be opened." };
    }

    window.open(parsed.toString(), "_blank", "noopener,noreferrer");
    return { success: true, message: `Opened ${parsed.toString()}` };
  },
};
