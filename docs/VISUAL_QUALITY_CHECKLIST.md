# Edit Terminal — Mandatory Visual Quality Checklist

> **Technical verification (`typecheck`, `vitest`, `ffprobe`) and creative approval are separate gates. Never deliver the first successful render automatically.**

---

## 1. Render Quality & Smoothness Audit

Evaluate both preview stills and exported MP4 playback for:
- Frame-accurate deterministic timing (30 FPS or 60 FPS where appropriate; never assume 60 FPS fixes poor motion).
- Smooth interpolation, camera continuity, and zero unexpected repeated/frozen frames.
- Grounded character movement and seamless transition overlaps.
- Exact audio-to-visual synchronization (every VO clip finishes cleanly before scene transition; zero clipping).
- Crisp image quality and text legibility at both `1920x1080` desktop and mobile phone scale.

---

## 2. Mandatory 12-Step Creative Review Gate

Before delivering any video:
1. Render representative frames across every scene (entry, mid-motion, transition, settled).
2. Inspect the visual composition of each frame.
3. Check typography readability at mobile-screen size.
4. Verify that the primary focal point is unmistakable.
5. Inspect character artwork, joints, and expressions.
6. Check animation continuity across extracted MP4 frames.
7. Review complete video playback where available.
8. Verify audio synchronization and loudness (`volumedetect`, no clipping).
9. Identify any cheap-looking or PowerPoint-like scenes.
10. Redesign and improve the weakest scenes.
11. Render the final video.
12. Verify technical streams using `ffprobe` (`npm run geostudio -- qa <project>`).

---

## 3. Visual Quality Scoring Rubric (1–10)

Score every production honestly with **actual rendered screenshots and evidence**. Never inflate scores without visual proof; any scene scoring `< 7` or resembling a presentation slide must be redesigned.

| Criterion | What to Verify |
| --- | --- |
| **1. Composition** | Clear focal point, 55–75% subject presence, foreground/midground/background depth |
| **2. Typography** | Confident scale (`90–150px` titles, `100–180px` stats), short phrases, high contrast |
| **3. Illustration Quality** | Cohesive, large custom SVG/Three.js or ChatGPT Work art (no tiny geometric placeholders) |
| **4. Animation Smoothness** | Natural easing, anticipation, follow-through, zero jitter or abrupt stops |
| **5. Camera Direction** | Motivated shot sizes, push-ins, reveals, parallax |
| **6. Visual Storytelling** | Shows the concept visually rather than writing paragraphs on screen |
| **7. Pacing** | Varied shot rhythm matching narration cadence |
| **8. Audio Design** | Clear VO, ducked music, purposeful SFX, synced transitions, zero clipping |
| **9. Brand Consistency** | Cohesive Edit Terminal editorial identity without forcing dark navy everywhere |
| **10. Mobile Readability** | Headline, focal subject, and subtitles remain legible on a phone screen |
