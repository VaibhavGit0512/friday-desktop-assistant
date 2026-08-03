import type { RefObject } from "react";
import type { TrackerStatus } from "@/lib/handTracker";

const MODE_LABEL: Record<TrackerStatus["mode"], string> = {
  idle: "STANDBY",
  spin: "SPIN",
  zoom: "ZOOM",
};

interface CameraPanelProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  overlayRef: RefObject<HTMLCanvasElement | null>;
  cameraOn: boolean;
  status: TrackerStatus;
}

export default function CameraPanel({ videoRef, overlayRef, cameraOn, status }: CameraPanelProps) {
  return (
    <div className={`camera-panel${cameraOn ? " visible" : ""}`}>
      {/* Mirrored preview so it behaves like a mirror */}
      <video ref={videoRef} muted playsInline className="camera-video" />
      <canvas ref={overlayRef} width={208} height={156} className="camera-overlay" />
      <div className="camera-status">
        {status.hands > 0
          ? `${status.hands} HAND${status.hands > 1 ? "S" : ""} · ${MODE_LABEL[status.mode]}`
          : "SHOW HANDS"}
      </div>
    </div>
  );
}
