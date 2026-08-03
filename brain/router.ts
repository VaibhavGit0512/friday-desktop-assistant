import type { Command } from "@/types/command";
import type { Intent, IntentName } from "@/types/intent";

interface IntentPattern {
  name: IntentName;
  patterns: RegExp[];
}

// Order matters only in that the first matching pattern wins.
const INTENT_PATTERNS: IntentPattern[] = [
  { name: "resetView", patterns: [/\breset\b/, /\bcenter\b/, /\bhome\b/] },
  { name: "zoomIn", patterns: [/\bzoom in\b/, /\bcloser\b/] },
  { name: "zoomOut", patterns: [/\bzoom out\b/, /\bfurther\b/, /\bfarther\b/] },
  { name: "toggleGestures", patterns: [/\bgesture/, /\bhand tracking\b/, /\bcamera\b/] },
  { name: "screenshot", patterns: [/\bscreenshot\b/, /\bcapture\b/, /\btake a (picture|photo)\b/] },
  { name: "openUrl", patterns: [/\bopen\b/, /\bgo to\b/, /\bnavigate to\b/] },
];

/**
 * Converts raw command text into a structured Intent. Parsing only — deciding
 * what to do about an intent is the Brain's job (see brain/engine.ts), not
 * the Router's. Keeping this boundary strict is what lets the Brain's
 * reasoning layer be swapped later without touching this file.
 */
export class CommandRouter {
  parse(command: Command): Intent {
    const raw = command.raw.trim();

    if (!raw) {
      return { name: "greet", raw, confidence: 1 };
    }

    const lower = raw.toLowerCase();
    for (const { name, patterns } of INTENT_PATTERNS) {
      if (patterns.some((pattern) => pattern.test(lower))) {
        return { name, raw, confidence: 1 };
      }
    }

    return { name: "unknown", raw, confidence: 0 };
  }
}
