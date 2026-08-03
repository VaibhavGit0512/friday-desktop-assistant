import type { Tool } from "@/types/tool";
import type { OrbSceneApi } from "@/engines/scene/sceneBuilder";

interface SceneToolDeps {
  getScene: () => OrbSceneApi | null;
  toggleGestures: () => void;
}

/**
 * These four already existed as tools since Phase 5 (Brain Foundation) —
 * migrated here to the richer Tool contract with metadata, and moved out of
 * the component into their own module. Behavior is unchanged.
 */
export function createSceneTools({ getScene, toggleGestures }: SceneToolDeps): Tool[] {
  return [
    {
      metadata: {
        name: "resetView",
        description: "Reset the orb camera to its default position.",
        category: "utility",
        permission: "none",
        safetyLevel: "safe",
        parameters: [],
      },
      run: () => {
        getScene()?.resetView();
        return { success: true };
      },
    },
    {
      metadata: {
        name: "zoomIn",
        description: "Zoom the orb camera in.",
        category: "utility",
        permission: "none",
        safetyLevel: "safe",
        parameters: [],
      },
      run: () => {
        getScene()?.zoomIn();
        return { success: true };
      },
    },
    {
      metadata: {
        name: "zoomOut",
        description: "Zoom the orb camera out.",
        category: "utility",
        permission: "none",
        safetyLevel: "safe",
        parameters: [],
      },
      run: () => {
        getScene()?.zoomOut();
        return { success: true };
      },
    },
    {
      metadata: {
        name: "toggleGestures",
        description: "Turn hand-gesture (webcam) tracking on or off.",
        category: "system",
        permission: "system",
        safetyLevel: "caution",
        parameters: [],
      },
      run: () => {
        toggleGestures();
        return { success: true };
      },
    },
  ];
}
