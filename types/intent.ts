/**
 * Known intents FRIDAY can act on today. Deliberately small — grows as real
 * capabilities (Brain, Tools, Business) are added, not speculatively ahead of them.
 */
export type IntentName =
  | "greet"
  | "resetView"
  | "zoomIn"
  | "zoomOut"
  | "toggleGestures"
  | "openUrl"
  | "screenshot"
  | "unknown";

/** A parsed, structured intent — what the Command Router hands to the Brain. */
export interface Intent {
  name: IntentName;
  /** The original command text this intent was parsed from. */
  raw: string;
  /** 1 for a confident pattern match, 0 for a fallback "unknown" result. */
  confidence: number;
}
