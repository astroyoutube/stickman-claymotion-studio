# MotionCraft Studio

A browser-based cinematic animation workspace for creating stickman and claymation-style story scenes with:

- Scene timeline and story canvas
- Stickman and clay-style scene presets
- Multilingual browser voice-over
- Adjustable speed and pitch
- WebVTT subtitle export
- WebM video export
- Responsive React + TypeScript interface

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite. No API keys or backend services are required for the built-in browser features.

## Build

```bash
npm run build
npm run preview
```

## Voice-over support

Voice previews use the browser Web Speech API. Available languages and voices depend on the user's operating system and browser. The app includes English, Hindi, Spanish, French, German, Japanese, and Arabic language selections.

## Video export

Export uses `MediaRecorder` and the canvas capture stream API. For the broadest browser compatibility, use a current Chrome or Edge version.
