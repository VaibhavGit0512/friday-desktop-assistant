export interface WakeWordMatch {
  matched: boolean;
  /** Text remaining after the wake phrase is stripped, e.g. "reset the view" from "Friday, reset the view". */
  remainder: string;
}

const DEFAULT_WAKE_PHRASES = ["hey friday", "friday"];

/**
 * Matches a transcript against known wake phrases. Longest phrases are checked
 * first so "hey friday" isn't shadowed by the shorter "friday".
 */
export class WakeWordMatcher {
  private phrases: string[];

  constructor(phrases: string[] = DEFAULT_WAKE_PHRASES) {
    this.phrases = [...phrases].sort((a, b) => b.length - a.length);
  }

  check(transcript: string): WakeWordMatch {
    const trimmed = transcript.trim();
    const normalized = trimmed.toLowerCase();

    for (const phrase of this.phrases) {
      if (normalized === phrase) {
        return { matched: true, remainder: "" };
      }
      if (normalized.startsWith(`${phrase} `)) {
        return { matched: true, remainder: trimmed.slice(phrase.length).trim() };
      }
      if (normalized.startsWith(`${phrase},`)) {
        return { matched: true, remainder: trimmed.slice(phrase.length + 1).trim() };
      }
      if (normalized.includes(phrase)) {
        // Wake phrase appears mid-sentence ("ok friday can you...") — still counts
        // as invoked; we don't attempt to extract a reliable remainder here.
        return { matched: true, remainder: "" };
      }
    }

    return { matched: false, remainder: "" };
  }
}
