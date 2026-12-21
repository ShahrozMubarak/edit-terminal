---
name: edit-terminal-production
description: Mix narration, music and effects, create captions, render or batch projects and run technical and visual QA on exported video with Remotion and FFmpeg.
---

# Finish and verify a production

1. Check the requested runtime, fps, canvas, narration and output format. Follow [audio and captions](references/audio.md) for stream inspection, mixing, FFmpeg platform support and subtitles. Check sync at the opening, a middle transient and the final syllable.
2. Follow [batch production](references/batch.md) for manifests, preview settings and memory limits. Verify total frames after overlap. Use [the CLI](../../../docs/CLI_REFERENCE.md) with the actual project ID in place of PROJECT.

```sh
npm run geostudio -- validate PROJECT
npm run geostudio -- render PROJECT --profile=720p
npm run geostudio -- render PROJECT --profile=1080p
npm run geostudio -- qa PROJECT
```

3. Review the preview before the final render. Use the [four verification layers](references/verification.md), [12-step visual review](../../../docs/VISUAL_QUALITY_CHECKLIST.md) and [creative audit](../../../docs/CREATIVE_QUALITY_AUDIT.md). Judge the export against the brief's dimensions and duration. The demo values are examples.
4. Deliver the checked video, requested captions and editable project as applicable. Report any unverified steps. Keep generated output under projects/PROJECT/out/.
