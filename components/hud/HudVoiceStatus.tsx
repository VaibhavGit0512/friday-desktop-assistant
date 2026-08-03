export type VoiceHudState = "idle" | "listening" | "thinking" | "speaking" | "error" | "unsupported";

const LABEL: Record<VoiceHudState, string> = {
  idle: "VOICE: IDLE",
  listening: "LISTENING…",
  thinking: "THINKING…",
  speaking: "SPEAKING…",
  error: "MIC ERROR",
  unsupported: "VOICE UNSUPPORTED",
};

interface HudVoiceStatusProps {
  state: VoiceHudState;
  message?: string | null;
}

export default function HudVoiceStatus({ state, message }: HudVoiceStatusProps) {
  return (
    <div className="hud hud-voice-status">
      <div>
        {LABEL[state]}
        <span className="voice-dot" />
      </div>
      {message && state === "error" && <div>{message}</div>}
    </div>
  );
}
