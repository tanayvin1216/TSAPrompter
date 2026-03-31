# VisionFlowStudio
**AI-Powered Teleprompter with Eye Tracking, Voice Commands & Hand Gestures**

`React` `TypeScript` `Tailwind CSS` `WebGazer.js` `MediaPipe` `Vercel`

---

**Hands-free teleprompter for presenters and content creators**
[View Live Demo →](https://tannyprompter.vercel.app)

## The Story

Every content creator knows the struggle — you're recording, trying to read your script, and your eyes keep darting off-camera to check the teleprompter. Traditional teleprompters scroll at a fixed speed and you just have to keep up. I wanted something smarter — something that keeps up with *you*. VisionFlowStudio uses your webcam and microphone to let you control scrolling with your eyes, voice, and hand gestures. No hardware needed, everything runs in your browser.

> ⚠️ **Note:** This is a working prototype. The core teleprompter works well, but the AI vision features (eye tracking, hand gestures) can be unreliable depending on your browser, lighting, and webcam. Voice commands work best in Chrome. It's a proof of concept for what hands-free teleprompting could look like.

## What It Does

👁️ **Eye tracking** — calibrate once, then the script follows your gaze. Look down to speed up, look up to slow down

🎤 **Voice commands** — say "pause", "resume", "faster", "slower", or "restart" to control scrolling hands-free

🤚 **Hand gestures** — wave to pause, thumbs up to resume, swipe to adjust speed. All detected via webcam using MediaPipe

🗣️ **Speech-paced scrolling** — the script advances at the speed you're actually talking, using mic volume detection

💾 **Script management** — save multiple scripts locally, load them anytime, export as .txt

🔒 **Privacy-first** — all processing happens locally in your browser. No data is ever sent to any server

⌨️ **Keyboard controls** — Space to pause, arrows for speed, brackets for font size, R to restart

## Tech Stack

- **Frontend:** React 19 + TypeScript (strict mode) + Tailwind CSS v4
- **Eye Tracking:** WebGazer.js (browser-based gaze prediction)
- **Hand Gestures:** MediaPipe Tasks Vision (gesture recognition + hand landmarks)
- **Voice:** Web Speech API (native browser speech recognition)
- **Audio:** Web Audio API (mic volume analysis for speech-paced scrolling)
- **Storage:** localStorage (no backend)
- **Deploy:** Vercel

## Running Locally

```bash
git clone https://github.com/tanayvin1216/TSAPrompter.git
cd TSAPrompter
npm install
npm run dev
```

Open `http://localhost:5173` in Chrome (best browser support for speech + vision APIs).

## Known Limitations

- Eye tracking accuracy depends heavily on lighting and calibration — works best in well-lit rooms
- WebGazer.js can conflict with other camera-using features when run simultaneously
- Voice commands only work in Chrome and Edge (Web Speech API not supported in Firefox/Safari)
- Hand gesture detection runs on the main thread and can impact scroll smoothness on older hardware
- The MediaPipe gesture model (~8MB) loads on first activation

## Contributing

Bug reports, feature suggestions, and PRs are welcome.

Built with ❤️ as a proof of concept for AI-powered teleprompting
