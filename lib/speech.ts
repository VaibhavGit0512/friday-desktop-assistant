type SpeechCallback = (text: string) => void;

/**
 * Mic-side state only (recognition lifecycle). "Speaking" (TTS) is tracked
 * separately by the orchestrator, since this class doesn't own playback —
 * see components/FridayOrb.tsx. A full unified Speech Engine state machine
 * remains a future dedicated phase; this is a minimal, additive hardening
 * pass adding the state reporting and clean stop/restart this phase needs.
 */
export type VoiceState = "idle" | "listening" | "error" | "unsupported";

type StateCallback = (state: VoiceState, message?: string) => void;

export class SpeechAssistant {
  private recognition: any = null;
  private isListening = false;

  constructor(
    private onResult: SpeechCallback,
    private onStateChange?: StateCallback,
  ) {
    if (typeof window === "undefined") return;

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      console.error("Speech Recognition not supported.");
      this.onStateChange?.("unsupported", "Voice isn't supported in this browser.");
      return;
    }

    this.recognition = new (SpeechRecognitionAPI as any)();
    this.recognition.continuous = true;
    this.recognition.interimResults = false;
    this.recognition.lang = "en-US";

    this.recognition.onresult = (event: any) => {
      const text =
        event.results[event.results.length - 1][0].transcript.trim();

      console.log("You said:", text);

      this.onResult(text);
    };

    this.recognition.onstart = () => {
      this.isListening = true;
      this.onStateChange?.("listening");
    };

    // Fires whenever recognition stops for ANY reason — a manual stop(), a
    // browser-level silence timeout, or a dropped connection. Without this,
    // isListening could get stuck true and every future start() would
    // silently no-op — this was the root cause of the "already started"
    // issue flagged early in the project.
    this.recognition.onend = () => {
      this.isListening = false;
      this.onStateChange?.("idle");
    };

    this.recognition.onerror = (e: any) => {
      console.log("Speech Error Event:", e);
      this.isListening = false;

      const isPermissionError = e?.error === "not-allowed" || e?.error === "service-not-allowed";
      this.onStateChange?.(
        "error",
        isPermissionError ? "Microphone access denied." : `Speech error: ${e?.error ?? "unknown"}`,
      );
    };
  }

  /** Whether this browser supports Speech Recognition at all. */
  get supported(): boolean {
    return !!this.recognition;
  }

  start() {
    if (!this.recognition || this.isListening) return;

    try {
      this.recognition.start();
      console.log("🎤 Listening...");
    } catch (err) {
      console.log("Start Error:", err);
      this.onStateChange?.("error", "Could not start listening.");
    }
  }

  stop() {
    if (!this.recognition || !this.isListening) return;

    this.recognition.stop();
    this.isListening = false;
    this.onStateChange?.("idle");
  }
}
