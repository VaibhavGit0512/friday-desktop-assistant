import type { RefObject } from "react";
import type { TrackerStatus } from "@/lib/handTracker";
import type { VoiceHudState } from "./HudVoiceStatus";
import CameraPanel from "./CameraPanel";
import ErrorBanner from "./ErrorBanner";

interface HudControlsProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  overlayRef: RefObject<HTMLCanvasElement | null>;
  cameraOn: boolean;
  cameraStarting: boolean;
  status: TrackerStatus;
  error: string | null;
  voiceState: VoiceHudState;
  onToggleGestures: () => void;
  onToggleVoice: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

const VOICE_BTN_LABEL: Record<VoiceHudState, string> = {
  idle: "TALK TO FRIDAY",
  listening: "LISTENING…",
  thinking: "THINKING…",
  speaking: "SPEAKING…",
  error: "TALK TO FRIDAY",
  unsupported: "VOICE UNAVAILABLE",
};

export default function HudControls({
  videoRef,
  overlayRef,
  cameraOn,
  cameraStarting,
  status,
  error,
  voiceState,
  onToggleGestures,
  onToggleVoice,
  onZoomIn,
  onZoomOut,
  onReset,
}: HudControlsProps) {
  return (
    <div className="hud hud-controls">
      <CameraPanel videoRef={videoRef} overlayRef={overlayRef} cameraOn={cameraOn} status={status} />

      <ErrorBanner error={error} />

      <div className="hud-row">
        <button
          type="button"
          className="hud-btn"
          aria-pressed={voiceState === "listening"}
          onClick={onToggleVoice}
          disabled={voiceState === "unsupported" || voiceState === "thinking" || voiceState === "speaking"}
        >
          {VOICE_BTN_LABEL[voiceState]}
        </button>
      </div>
      <div className="hud-row">
        <button
          type="button"
          className="hud-btn"
          aria-pressed={cameraOn}
          onClick={onToggleGestures}
          disabled={cameraStarting}
        >
          {cameraStarting ? "INITIALIZING…" : cameraOn ? "GESTURES ON" : "GESTURES OFF"}
        </button>
      </div>
      <div className="hud-row">
        <button type="button" className="hud-btn" onClick={onZoomIn} aria-label="Zoom in">
          +
        </button>
        <button type="button" className="hud-btn" onClick={onZoomOut} aria-label="Zoom out">
          −
        </button>
        <button type="button" className="hud-btn" onClick={onReset}>
          RESET
        </button>
      </div>
    </div>
  );
}
