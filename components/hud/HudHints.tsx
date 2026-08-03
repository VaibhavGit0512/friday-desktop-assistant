interface HudHintsProps {
  cameraOn: boolean;
}

export default function HudHints({ cameraOn }: HudHintsProps) {
  return (
    <div className="hud hud-hint">
      <div>
        <span className="key">DRAG</span> spin&nbsp;&nbsp;
        <span className="key">SCROLL</span> zoom
      </div>
      {cameraOn ? (
        <div>
          <span className="key">PINCH + MOVE</span> spin&nbsp;&nbsp;
          <span className="key">PINCH BOTH HANDS ± SPREAD</span> zoom
        </div>
      ) : (
        <div>
          <span className="key">G</span> hand gestures&nbsp;&nbsp;
          <span className="key">R</span> reset&nbsp;&nbsp;
          <span className="key">+/−</span> zoom
        </div>
      )}
    </div>
  );
}
