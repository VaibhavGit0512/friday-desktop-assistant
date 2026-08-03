# Vaibhav's FRIDAY

**v2.0 — Milestone 1**

A cinematic, holographic AI companion interface built with **Next.js**, **Three.js**, and **MediaPipe** hand tracking — control the orb with your voice or your bare hands through your webcam.

![Vaibhav's FRIDAY](docs/screenshot.png)

## Overview

FRIDAY renders a layered, animated 3D orb (wireframe shells, a glowing core, orbiting debris, drifting code-text, bloom + chromatic-aberration post-processing) inside a dark, glassmorphic HUD. You can control it three ways:

- **Mouse/touch** — drag to spin, scroll to zoom
- **Hand gestures** — pinch to spin, pinch with both hands to zoom, tracked live through your webcam
- **Voice** — click **TALK TO FRIDAY** (or press `V`), say **"Friday"** to get its attention, then give it a command

Under the hood, a voice command flows through a small pipeline — **Speech → Wake Word → Command Router → Brain → Tool Registry → Tool Executor → Tool → spoken response** — turning what you say into a real action and a real reply. See [How voice works](#how-voice-works) below for the full walkthrough.

## Requirements

- **Node.js** 18.18 or newer (20+ recommended)
- **npm** 9+ (ships with Node)
- A **Chromium-based browser** (Chrome or Edge) for full voice support — see [Browser compatibility](#browser-compatibility)
- A **webcam** if you want to use hand gestures (optional — the app works fully with mouse/keyboard only)
- A **microphone** if you want to use voice (optional — same as above)

## Installation

```bash
npm install
```

## Running locally

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Building for production

```bash
npm run build
npm run start
```

## Starting FRIDAY

Once the page loads, the orb is already live — you can drag/scroll immediately with no setup. Voice and gestures are both **off by default** and turn on with one click each:

- Click **TALK TO FRIDAY** (top area of the controls) to start listening. Your browser will ask for microphone permission the first time.
- Click **GESTURES OFF** to start hand tracking. Your browser will ask for camera permission the first time.

Both are optional — FRIDAY is fully usable with just a mouse.

## Folder structure

```
FRIDAY/
├── app/                  Next.js routes, layout, global styles
├── components/
│   ├── FridayOrb.tsx      thin orchestrator — wires engines together
│   └── hud/                HUD pieces (title, voice status, hints, controls, camera panel, errors)
├── engines/
│   └── scene/               orb construction, animation loop, post-processing
├── brain/
│   ├── wakeWord.ts           detects when FRIDAY is being addressed
│   ├── router.ts             parses commands into structured intents
│   ├── engine.ts             Brain Engine — decides + calls tools
│   └── reasoning.ts          rule-based decision logic (swappable for a real model later)
├── memory/
│   └── store.ts               short-term conversation context (in-memory only)
├── tools/
│   ├── registry.ts             Tool Registry — registration, lookup, discovery
│   ├── executor.ts             Tool Executor — validation + safe execution
│   ├── registerCoreTools.ts    wires all core tools into a registry
│   └── core/                    concrete tools (scene, browser, system)
├── lib/
│   ├── speech.ts              browser speech recognition + synthesis
│   └── handTracker.ts         MediaPipe hand-gesture tracking
├── types/                  shared Command / Intent / Brain / Tool types
└── docs/                   screenshots, assets
```

## Controls

### Mouse / touch

| Input | Action |
| --- | --- |
| Drag | Spin the orb |
| Scroll / pinch | Zoom in & out |

### Voice

| Say | Result |
| --- | --- |
| "Friday" | FRIDAY greets you |
| "Friday, reset the view" | Resets the camera |
| "Friday, zoom in" / "zoom out" | Zooms the orb |
| "Friday, toggle gestures" | Turns hand tracking on/off |
| "Friday, open YouTube" (or Google / GitHub / Wikipedia, or any spoken domain like "open example.com") | Opens the site in a new tab |
| "Friday, take a screenshot" | Captures the current orb view |

Anything said without the wake word ("Friday") is ignored.

### Hand gestures (webcam)

Click **GESTURES OFF** (or press `G`) and allow camera access, then:

| Gesture | Action |
| --- | --- |
| Pinch (thumb + index) one hand and move it | Spin the orb |
| Pinch with **both** hands, spread apart / bring together | Zoom in / out |

### Keyboard

| Key | Action |
| --- | --- |
| `G` | Toggle hand gestures |
| `V` | Toggle voice (start/stop listening) |
| `R` | Reset the view |
| `+` / `−` | Zoom in / out |

## How voice works

1. **Activation** — click **TALK TO FRIDAY** or press `V`. The browser prompts for microphone permission the first time; after that, clicking just starts listening.
2. **Listening** — the HUD shows **LISTENING…** in the top-right corner while the mic is live. Say anything — FRIDAY ignores it unless it hears the wake word.
3. **Wake word** — say **"Friday"**, optionally followed by a command in the same breath ("Friday, reset the view"). Speech that doesn't include "Friday" is silently dropped — this is intentional, so FRIDAY doesn't react to background conversation.
4. **Command Router** — once "Friday" is detected, whatever comes after it is parsed into a structured intent (e.g. "reset the view" → `resetView`).
5. **Brain** — the intent is handed to the Brain, which decides what to do and, if needed, calls a tool.
6. **Tool Registry → Tool Executor → Tool** — if the Brain decided to run something (like resetting the camera or opening a URL), the Tool Registry finds it, the Executor validates and runs it safely, and the result comes back.
7. **Response** — the HUD shows **THINKING…** while steps 4–6 happen, then **SPEAKING…** while FRIDAY's spoken reply plays through the browser's text-to-speech, then returns to **VOICE: IDLE**.

If something goes wrong — the mic API isn't supported, or you deny microphone permission — the HUD shows **MIC ERROR** or **VOICE UNSUPPORTED** with a short explanation, and voice-dependent buttons disable themselves rather than silently failing.

**Stopping/restarting:** click the mic button again (it now reads **LISTENING…**) or press `V` to stop. Recognition also cleans itself up automatically if the browser ends it on its own (e.g. after a period of silence) — the HUD returns to idle rather than getting stuck.

## How gesture access works

1. **Enable** — click **GESTURES OFF** or press `G`. The button reads **INITIALIZING…** while the camera starts and the hand-tracking model loads.
2. **Camera permission** — your browser asks for camera access the first time. If you deny it, the HUD shows a clear **CAMERA ACCESS DENIED** error instead of failing silently.
3. **Tracking** — once running, a small preview panel shows your camera feed with hand landmarks drawn over it, plus a live status line ("1 HAND · SPIN", "2 HANDS · ZOOM", or "SHOW HANDS" if none are detected).
4. **Control** — pinch (thumb + index touching) with one hand and move it to spin the orb; pinch with both hands and spread/bring them together to zoom.
5. **Disable** — click **GESTURES ON** again or press `G`. This stops the camera stream, cancels the tracking loop, and clears the preview — nothing keeps running in the background after you turn it off.

Gestures are entirely optional and independent of voice — you can use either, both, or neither.

## Permissions FRIDAY may ask for

| Permission | When | Why | Required? |
| --- | --- | --- | --- |
| Microphone | First time you activate voice | Speech recognition needs raw audio to transcribe | No — voice is optional |
| Camera | First time you enable gestures | Hand tracking needs a live video feed | No — gestures are optional |

FRIDAY never asks for anything beyond these two. Denying either just disables that feature — the rest of the app keeps working normally.

## How the Tool Framework connects to FRIDAY

Every action FRIDAY can actually perform — resetting the camera, zooming, toggling gestures, opening a URL, taking a screenshot — is a **Tool**: a small object with metadata (name, category, required permission, safety level, parameters) and a `run()` function. Tools are registered into a central **Tool Registry**, and the **Tool Executor** is the only thing that ever calls them — it validates required parameters first, and guarantees a structured success/failure result even if a tool throws an error internally, so a broken tool can never crash the rest of FRIDAY. The Brain never touches tool implementations directly; it only knows tool *names*, which is what makes it possible to add new tools later (desktop automation, business actions, more browser actions) without changing the Brain, Router, or Wake Word Engine at all.

## What works now

- Cinematic orb rendering, mouse/touch control
- Hand-gesture control via webcam (spin/zoom)
- Voice activation with clear idle/listening/thinking/speaking/error states
- Wake-word detection ("Friday")
- Full command pipeline: Speech → Wake Word → Router → Brain → Tools → spoken response
- Working tools: reset view, zoom in/out, toggle gestures, open a URL, take a screenshot

## Known limitations

- **`openApplication` is a stub.** A browser tab cannot launch native desktop applications — there's no OS-level access from client-side JavaScript. This tool is registered and discoverable so the framework's shape is already correct, but it currently just explains that it isn't available yet. Real desktop automation needs a native companion process, which is planned but not built.
- **Reasoning is rule-based, not AI.** `brain/reasoning.ts` matches known intents with pattern rules — it doesn't understand open-ended requests. A real model will plug into this same file later.
- **Memory is short-term and in-browser only.** It resets on page reload — there's no persistence yet.
- **Voice recognition quality depends on your browser.** See [Browser compatibility](#browser-compatibility) below.

## Browser compatibility

Voice input uses the browser's native Speech Recognition API, which is not supported everywhere:

| Browser | Support |
| --- | --- |
| Chrome / Edge | Full support |
| Safari | Partial — may behave inconsistently |
| Firefox | Not supported |

Mouse, touch, and hand-gesture controls work in any modern browser regardless of voice support.

## Troubleshooting

**"Camera access denied" / gestures won't turn on**
Your browser blocked camera permission. Check the site permissions icon in the address bar and allow camera access, then click **GESTURES OFF** again.

**"MIC ERROR" / voice doesn't respond to "Friday"**
1. Confirm you're on Chrome or Edge (see [Browser compatibility](#browser-compatibility)).
2. Make sure you allowed microphone access when prompted — if you denied it, reset the site's permission in your browser settings and reload.
3. Click the voice button (or press `V`) to (re)start listening — the recognizer can stop after silence or a browser-level timeout, and the HUD will show **VOICE: IDLE** when that happens.

**"VOICE UNSUPPORTED"**
Your browser doesn't implement the Speech Recognition API at all (this is expected on Firefox). Switch to Chrome or Edge for voice — everything else in FRIDAY still works.

**`npm run build` fails with an SWC/native binary error**
This usually means `node_modules` was installed on a different OS/architecture than you're building on (e.g. copied between Windows and Linux). Delete `node_modules` and reinstall on the target machine:
```bash
rm -rf node_modules
npm install
```

**Orb doesn't render / blank screen**
Check the browser console for WebGL errors — the scene requires WebGL support, which is disabled in some locked-down or headless browser configurations.

## Roadmap

This is **Milestone 1**, now with a **Brain Foundation**, a **Tool Execution Framework**, and working **voice/gesture activation flows** — FRIDAY can be used end-to-end today. Not included yet, by design:

- A real reasoning model (LLM-backed responses) — `brain/reasoning.ts` is the seam where this plugs in
- Persistent (cross-session) memory — `memory/store.ts` is in-memory only today
- Real desktop automation — needs a native companion process, not yet built
- Business tooling (invoices, CRM, etc.)
- Multi-agent orchestration, a vision system

These are scoped in the project's development handbook and will land in later milestones.

## License

MIT
