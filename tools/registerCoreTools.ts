import type { ToolRegistry } from "./registry";
import type { OrbSceneApi } from "@/engines/scene/sceneBuilder";
import { createSceneTools } from "./core/sceneTools";
import { openUrlTool } from "./core/browserTools";
import { screenshotTool, openApplicationTool } from "./core/systemTools";

interface CoreToolDeps {
  getScene: () => OrbSceneApi | null;
  toggleGestures: () => void;
}

export function registerCoreTools(registry: ToolRegistry, deps: CoreToolDeps) {
  for (const tool of createSceneTools(deps)) {
    registry.register(tool);
  }
  registry.register(openUrlTool);
  registry.register(screenshotTool);
  registry.register(openApplicationTool);
}
