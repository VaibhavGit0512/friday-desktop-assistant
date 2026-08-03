import type { Intent } from "@/types/intent";
import type { BrainContext, BrainResponse } from "@/types/brain";

// A handful of common site names so "Friday, open YouTube" works without
// requiring an exact URL to be spoken. Deliberately small — not meant to be
// a general-purpose search/lookup, just a convenience for a few common cases.
const SITE_ALIASES: Record<string, string> = {
  google: "https://google.com",
  youtube: "https://youtube.com",
  github: "https://github.com",
  wikipedia: "https://wikipedia.org",
};

/** Pulls a URL out of free text — either an explicit domain, or a known site name. */
function extractUrl(raw: string): string | null {
  const lower = raw.toLowerCase();

  const domainMatch = lower.match(/\b((https?:\/\/)?[a-z0-9-]+(\.[a-z]{2,})+(\/\S*)?)\b/);
  if (domainMatch) {
    const found = domainMatch[1];
    return found.startsWith("http") ? found : `https://${found}`;
  }

  for (const [name, url] of Object.entries(SITE_ALIASES)) {
    if (lower.includes(name)) return url;
  }

  return null;
}

/**
 * Decides how FRIDAY should respond to an intent. Rule-based today —
 * deliberately just a switch over known intents, so it's obvious exactly
 * where to plug in a real model later without touching BrainEngine, the
 * Tool Registry, or anything upstream (Router/Wake Word/Speech).
 *
 * `context` is accepted now (not yet used for branching) so the function
 * signature doesn't need to change when memory-aware reasoning is added.
 */
export function decide(intent: Intent, context: BrainContext): BrainResponse {
  void context; // reserved for memory-aware reasoning in a later phase

  switch (intent.name) {
    case "greet":
      return { reply: "Yes Vaibhav, I'm listening." };
    case "resetView":
      return { reply: "Resetting the view.", toolCall: { name: "resetView" } };
    case "zoomIn":
      return { reply: "Zooming in.", toolCall: { name: "zoomIn" } };
    case "zoomOut":
      return { reply: "Zooming out.", toolCall: { name: "zoomOut" } };
    case "toggleGestures":
      return { reply: "Toggling gesture tracking.", toolCall: { name: "toggleGestures" } };
    case "screenshot":
      return { reply: "Taking a screenshot.", toolCall: { name: "screenshot" } };
    case "openUrl": {
      const url = extractUrl(intent.raw);
      if (!url) {
        return { reply: "Which site would you like me to open?" };
      }
      return { reply: `Opening ${url}.`, toolCall: { name: "openUrl", args: { url } } };
    }
    case "unknown":
    default:
      return { reply: "I didn't catch a command for that." };
  }
}
