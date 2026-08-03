"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SpeechAssistant, type VoiceState } from "@/lib/speech";
import { createOrbScene, type OrbSceneApi } from "@/engines/scene/sceneBuilder";
import { HandTracker, type TrackerStatus } from "@/lib/handTracker";
import { WakeWordMatcher } from "@/brain/wakeWord";
import { CommandRouter } from "@/brain/router";
import { BrainEngine } from "@/brain/engine";
import { ToolRegistry } from "@/tools/registry";
import { registerCoreTools } from "@/tools/registerCoreTools";
import { MemoryStore } from "@/memory/store";
import HudTitle from "@/components/hud/HudTitle";
import HudHints from "@/components/hud/HudHints";
import HudControls from "@/components/hud/HudControls";
import HudVoiceStatus, { type VoiceHudState } from "@/components/hud/HudVoiceStatus";

type CameraState = "off" | "starting" | "on" | "error";

export default function FridayOrb() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<OrbSceneApi | null>(null);
  const trackerRef = useRef<HandTracker | null>(null);
  const speechRef = useRef<SpeechAssistant | null>(null);
  const wakeWordRef = useRef(new WakeWordMatcher());
  const routerRef = useRef(new CommandRouter());
  const toolsRef = useRef(new ToolRegistry());
  const brainRef = useRef(new BrainEngine(toolsRef.current));
  const memoryRef = useRef(new MemoryStore());
  const [camera, setCamera] = useState<CameraState>("off");
  const [status, setStatus] = useState<TrackerStatus>({ hands: 0, mode: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [voiceState, setVoiceState] = useState<VoiceHudState>("idle");
  const [voiceMessage, setVoiceMessage] = useState<string | null>(null);

  const stopGestures = useCallback(() => {
    trackerRef.current?.stop();
    trackerRef.current = null;
    setCamera("off");
    setStatus({ hands: 0, mode: "idle" });
  }, []);

  const startGestures = useCallback(async () => {
    const video = videoRef.current;
    const overlay = overlayRef.current;
    if (!video || !overlay || trackerRef.current) return;

    setCamera("starting");
    setError(null);

    const tracker = new HandTracker(video, overlay, {
      onRotate: (dt, dp) => sceneRef.current?.rotateBy(dt, dp),
      onZoom: (factor) => sceneRef.current?.zoomBy(factor),
      onStatus: setStatus,
    });
    trackerRef.current = tracker;

    try {
      await tracker.start();
      setCamera("on");
    } catch (err) {
      trackerRef.current = null;
      tracker.stop();
      setCamera("error");
      setError(
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "CAMERA ACCESS DENIED"
          : "TRACKING INIT FAILED",
      );
    }
  }, []);

  const toggleGestures = useCallback(() => {
    if (trackerRef.current) stopGestures();
    else void startGestures();
  }, [startGestures, stopGestures]);

  const toggleVoice = useCallback(() => {
    if (voiceState === "listening") speechRef.current?.stop();
    else speechRef.current?.start();
  }, [voiceState]);

  // Scene lifecycle — unchanged from before.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const scene = createOrbScene(container);
    sceneRef.current = scene;
    return () => {
      trackerRef.current?.stop();
      trackerRef.current = null;
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Register the Brain's tools once. This is the only bridge between the
  // Brain (UI-agnostic) and the scene/gesture engines (UI-owned).
  useEffect(() => {
    registerCoreTools(toolsRef.current, {
      getScene: () => sceneRef.current,
      toggleGestures,
    });
  }, [toggleGestures]);

  // Speech → Wake Word → Command Router → Brain → Tools pipeline.
  useEffect(() => {
    const router = routerRef.current;
    const brain = brainRef.current;
    const memory = memoryRef.current;

    const onVoiceState = (state: VoiceState, message?: string) => {
      setVoiceMessage(message ?? null);
      // "listening"/"idle"/"error"/"unsupported" map straight across; the
      // orchestrator layers "thinking"/"speaking" on top around Brain and
      // TTS calls below, since SpeechAssistant only owns mic state.
      setVoiceState(state);
    };

    speechRef.current = new SpeechAssistant((text) => {
      console.log("VOICE:", text);

      const wake = wakeWordRef.current.check(text);
      if (!wake.matched) return; // normal speech, not addressed to FRIDAY — ignore

      speechRef.current?.stop();
      setVoiceState("thinking");

      const command = { source: "voice" as const, raw: wake.remainder, timestamp: Date.now() };
      const intent = router.parse(command);

      void brain.process(intent, { memory: memory.getContext() }).then((response) => {
        memory.record(command.raw, response.reply);

        const utterance = new SpeechSynthesisUtterance(response.reply);
        utterance.onstart = () => setVoiceState("speaking");
        utterance.onend = () => setVoiceState("idle");
        utterance.onerror = () => setVoiceState("idle");

        window.speechSynthesis.cancel();
        speechSynthesis.speak(utterance);
      });
    }, onVoiceState);

    if (speechRef.current && !speechRef.current.supported) {
      setVoiceState("unsupported");
    }

    return () => {
      speechRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case "+":
        case "=":
          sceneRef.current?.zoomIn();
          break;
        case "-":
        case "_":
          sceneRef.current?.zoomOut();
          break;
        case "r":
        case "R":
          sceneRef.current?.resetView();
          break;
        case "g":
        case "G":
          toggleGestures();
          break;
        case "v":
        case "V":
          toggleVoice();
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleGestures, toggleVoice]);

  const cameraOn = camera === "on";

  return (
    <>
      <div ref={containerRef} className="orb-root" />

      <div className="overlay-vignette" />
      <div className="overlay-grain" />
      <div className="overlay-scanlines" />

      <HudTitle />
      <HudVoiceStatus state={voiceState} message={voiceMessage} />
      <HudHints cameraOn={cameraOn} />
      <HudControls
        videoRef={videoRef}
        overlayRef={overlayRef}
        cameraOn={cameraOn}
        cameraStarting={camera === "starting"}
        status={status}
        error={error}
        voiceState={voiceState}
        onToggleGestures={toggleGestures}
        onToggleVoice={toggleVoice}
        onZoomIn={() => sceneRef.current?.zoomIn()}
        onZoomOut={() => sceneRef.current?.zoomOut()}
        onReset={() => sceneRef.current?.resetView()}
      />
    </>
  );
}
