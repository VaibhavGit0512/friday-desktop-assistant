import type { Tool } from "@/types/tool";

export const screenshotTool: Tool = {
  metadata: {
    name: "screenshot",
    description: "Capture the current orb view as a PNG data URL.",
    category: "system",
    permission: "read",
    safetyLevel: "safe",
    parameters: [],
  },
  run: () => {
    if (typeof document === "undefined") {
      return { success: false, message: "Screenshot is only available in a browser context." };
    }

    // DOM-only lookup — deliberately does not touch engines/scene/*, which is
    // off-limits this phase. The Three.js renderer appends its <canvas> under
    // the .orb-root container; we read it directly rather than adding a new
    // capture method to the Scene Engine's public API.
    const canvas = document.querySelector<HTMLCanvasElement>(".orb-root canvas");
    if (!canvas) {
      return { success: false, message: "No active scene canvas found to capture." };
    }
    try {
      const dataUrl = canvas.toDataURL("image/png");
      return { success: true, message: "Screenshot captured.", data: dataUrl };
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : "Could not capture the canvas.",
      };
    }
  },
};

export const openApplicationTool: Tool = {
  metadata: {
    name: "openApplication",
    description: "Open a native desktop application.",
    category: "desktop",
    permission: "system",
    safetyLevel: "dangerous",
    parameters: [
      { name: "name", type: "string", required: true, description: "Name of the application to open." },
    ],
  },
  run: (args) => {
    const appName = String(args?.name ?? "the requested application");
    // Honest limitation, not a real capability yet: a browser tab has no way
    // to launch native OS applications. Real desktop automation needs a local
    // companion process (see the handbook's Desktop Control module) that does
    // not exist yet and is explicitly out of scope for this phase. The tool
    // is registered and discoverable now so the Brain/Registry contract is
    // already correct for when that companion process is built.
    return {
      success: false,
      message: `Opening ${appName} isn't available yet — FRIDAY runs entirely in the browser with no OS-level companion process. This is planned for a future Desktop Automation phase.`,
    };
  },
};
