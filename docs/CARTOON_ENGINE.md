# GeoStudio Phase 4C — Asset-Independent 2D Cartoon Animation Engine (`CARTOON_ENGINE`)

**Cartoon Engine V2** (`src/cartoon/`, `src/components/cartoon/`, `src/compositions/cartoon/`) is a deterministic, asset-independent 2D cutout skeletal animation system built for historical and geopolitical documentaries in Remotion.

Every character body part, backdrop parallax layer, and prop supports external transparent PNG or SVG replacement via `public/` + `staticFile()` without modifying bone kinematics, expressions, lip-sync logic, or episode timelines.

---

## 1. Universal Forward-Kinematics Character Rig (`src/cartoon/characterSchema.ts`)

`solveForwardKinematics(manifest, pose)` computes deterministic world positions and inherited rotations for **21 anatomical & gear slots** (`RIG_PART_IDS`):

- **Root & Core**: `torso` (root `parent: null`), `clothing` (parent `torso`)
- **Head & Face**: `head`, `hair`, `eyes`, `eyebrows`, `mouth`, `accessory`
- **Arms & Held Items**: `upperArmL` -> `forearmL` -> `handL`, `upperArmR` -> `forearmR` -> `handR` -> `heldObject`
- **Legs & Feet**: `upperLegL` -> `lowerLegL` -> `footL`, `upperLegR` -> `lowerLegR` -> `footR`

Child joint sockets rotate and scale around their parent pivot (`parentWorldJoint + Rotate(parentRot, child.joint)`), guaranteeing zero floating or disconnected limbs across extreme poses (`walk`, `run`, `fall`, `celebrate`).

### Pivot & Asset Box Conventions
- Standard logical stage box is `320x420` (`groundY: 400`, `rootAnchor: { x: 160, y: 248 }`).
- For each `RigPartSpec`:
  - `joint`: socket offset in unrotated parent space where this bone attaches.
  - `pivot`: local pixel coordinate inside the part's asset box (`width x height`) around which the part rotates (`transformOrigin` in `<svg>` / `<image>`).
- **External PNG / SVG Requirements**:
  - Save artwork under `public/...` and pass the relative path (e.g. `cartoon/demo-custom-head.png`) with `kind: 'png-file'` or `'svg-file'`.
  - PNGs should use RGBA with transparent backgrounds and trimmed bounding boxes (keep raster dimensions `<= 512px` per bone slot for 16 GB RAM efficiency).
  - SVGs should declare explicit `viewBox` attributes and stroke/outline thickness matched to dark ink `#081423`.

---

## 2. Character Manifests & Asset Swapping (`src/cartoon/characters.ts`)

All characters are validated by Zod (`CharacterManifestSchema`) including `dimensions`, `palette`, `parts`, `attachmentPoints`, `defaultPose`, `clothingVariants`, `accessories`, and `provenance`.

Built-in manifests (`CHARACTER_MANIFEST_REGISTRY`):

| ID | Role / Silhouette | Default Accessory |
| --- | --- | --- |
| `historian-narrator` | Dr. Julian Vale (Historian) | `glasses` |
| `diplomat-envoy` | Envoy Clara Vance | `none` |
| `general-commander` | Gen. Victor Ward | `peaked-cap` |
| `citizen-worker` | Samir Rao (Dockworker) | `hardhat` |
| `monarch-ruler` | Regent Aurelia IV | `crown` |
| `custom-png-demo` | External `png-file` head + `svg-file` coat variant | `glasses` |

Use `withReplacedPartAssets(manifest, overrides)` or per-actor `partAssetOverrides` in manifests to swap custom artwork (including future ChatGPT Work character packs) with zero code changes:

```ts
import { withReplacedPartAssets } from '../cartoon/characterSchema';
import { HISTORIAN_NARRATOR_MANIFEST } from '../cartoon/characters';

const customCharacter = withReplacedPartAssets(HISTORIAN_NARRATOR_MANIFEST, {
  head: { kind: 'png-file', src: 'cartoon/custom-head.png', width: 120, height: 120, pivot: { x: 60, y: 100 } },
  clothing: { kind: 'svg-file', src: 'cartoon/custom-coat.svg', width: 106, height: 120, pivot: { x: 53, y: 60 } },
});
```

---

## 3. Movement Presets, Blending & Comedic Timing (`src/cartoon/animations.ts`)

- **20 Animation Presets** (`CARTOON_ANIMATION_IDS`):
  `idle`, `blink`, `walk`, `run`, `sit`, `stand-up`, `turn`, `point`, `wave`, `shrug`, `talk`, `nod`, `shake-head`, `celebrate`, `surprised`, `fall`, `pickup`, `hold-prop`, `enter`, `exit`.
- **Pose Blending & Clip Timelines**: `blendRigPoses(a, b, t)` interpolates every bone cleanly; `evaluateCharacterTimeline(frame, fps, clips, defaultPose)` sequences multiple clips with configurable `blendFrames`, `speed`, `intensity`, and `easing` (`linear`, `cubicInOut`, `editorialOut`).
- **Comedic Timing**: `evaluateSquashStretch()` adds anticipation -> squash -> recovery volume deformation, and `applyFreezeFrame()` holds reaction poses deterministically over configurable frame spans.

---

## 4. Expressions & Offline Lip-Sync (`src/cartoon/expressions.ts`, `src/cartoon/lipSync.ts`)

- **10 Facial Expressions** (`CARTOON_EXPRESSIONS`):
  `neutral`, `happy`, `angry`, `sad`, `surprised`, `confused`, `worried`, `determined`, `skeptical`, `laughing` — controlling independent eye openness, deterministic blink cycles, pupil gaze offsets, eyebrow slant/height, sweat drop, blush, and exaggeration scaling (`[0.5..1.6]`).
- **Lip-Sync Modes (`evaluateDialogueForSpeaker`)**:
  1. `amplitudeSamples`: Per-frame or downsampled normalized `[0..1]` waveform envelope that closes mouths cleanly whenever amplitude falls below `silenceThreshold`.
  2. `cues`: Manual timestamped `{ startFrame, endFrame, shape, intensity }` spans across 8 viseme shapes (`closed`, `rest`, `aa`, `ee`, `oo`, `fv`, `mbp`, `wide`).
  3. `visemes` / `estimateTextVisemes`: Explicit viseme frame timeline, or deterministic vowel/consonant text pacing (`estimateTextVisemes`).
  - **Accuracy Note**: `amplitudeSamples` drives openness from audio energy, and `estimateTextVisemes` is explicitly a deterministic syllable-rhythm heuristic for script previews — **not** phoneme-aligned speech recognition (ASR). For tight close-ups requiring exact mouth shapes, supply explicit `cues` or `visemes`.

---

## 5. Environments, Props, Effects & Camera (`src/components/cartoon/`, `src/cartoon/sceneCamera.ts`)

- **Environments (`CartoonEnvironment`)**: `historical-village`, `meeting-room`, `desert-landscape`, `medieval-castle`, `modern-city`, `maritime-port` with `day | dusk | night` lighting and 6 parallax layers (`sky`, `distant`, `bgBuildings`, `midground`, `ground`, `foreground`), each overridable via `layerAssetOverrides`.
- **Articulated Props & Vehicles (`CartoonProp`)**: `ship` (wave bob), `car`, `truck`, `train`, `historical-carriage` (wheel rotation derived from X displacement), `aircraft` (spinning propeller), `flag` (sinusoidal fabric wave), `document`, `furniture`, `building`, `tool`, `historical-object`, plus external `assetSrc`.
- **Comedic & Explanatory Effects (`CartoonEffects`)**: `surprise-lines`, `dust-cloud`, `motion-lines`, `sweat-drop`, `question-mark`, `speech-bubble`, `impact-burst`.
- **Stage Camera (`evaluateCartoonCamera`)**: Supports `wide`, `medium`, `closeup`, `dialogue-two-shot` framing (`getShotPresetFraming`), smooth zoom/pan keyframes, instant reaction `'cut'` transitions, and viewport-edge clamping.

---

## 6. Production Pipeline Integration (`EpisodeManifestSchema`)

`EpisodeSceneSchema` accepts `sceneType: 'cartoon-scene'` with a validated `cartoon: CartoonSceneSpecSchema` block:

```json
{
  "id": "treaty-negotiation",
  "startSeconds": 0,
  "durationSeconds": 6,
  "durationInFrames": 180,
  "sceneType": "cartoon-scene",
  "narration": "Envoys met along the frontier to draft a truce.",
  "assets": ["cartoon-demo-head-png"],
  "overlays": {
    "kicker": "DIPLOMATIC PRELUDE",
    "title": "Treaty at Dawn",
    "citation": "GeoStudio Archival Script"
  },
  "sources": ["GeoStudio Internal Historical Example"],
  "cartoon": {
    "environment": "medieval-castle",
    "timeOfDay": "day",
    "actors": [
      {
        "id": "envoy",
        "manifestId": "diplomat-envoy",
        "x": 720,
        "y": 845,
        "heldObject": "treaty",
        "expression": "determined",
        "animation": "talk"
      }
    ],
    "dialogue": [
      {
        "id": "line-1",
        "speakerId": "envoy",
        "text": "Sign before midnight.",
        "startFrame": 12,
        "durationFrames": 66
      }
    ],
    "props": [{ "id": "banner", "type": "flag", "x": 1280, "y": 840 }]
  }
}
```

---

## 7. Studio Compositions & Observed Benchmarks

All Phase 4C compositions live in `src/Root.tsx` under `<Folder name="Cartoon-V2">`:
- `CartoonEngineShowcase` (`900` frames / `30.0s`)
- Individual showcases: `CharacterRigShowcase`, `CharacterMovementShowcase`, `CharacterExpressionsShowcase`, `CharacterDialogueShowcase`, `CartoonCrowdShowcase`, `CartoonEnvironmentShowcase`, `CartoonPropsShowcase`, `CartoonCameraShowcase`

### Observed Render Benchmarks (`Darwin 22.6.0` x64, `--concurrency=2`)

| Preset | Command | Resolution / FPS | Duration | Wall Time | File Size | Verified |
| --- | --- | --- | --- | --- | --- | --- |
| 720p Preview | `npm run render:cartoon-preview` | `1280x720` @ `30 fps` (`yuv420p`) | `30.00s` (`900f`) | `54s` | `1,577,829 B` (`1.5 MB`) | `probe-video.mjs` |
| 1080p Final | `npm run render:cartoon` | `1920x1080` @ `30 fps` (`yuv420p`) | `30.00s` (`900f`) | `1m19s` | `9,703,416 B` (`9.3 MB`) | `probe-video.mjs` |

---

## 8. Future ChatGPT Work Asset Workflow & Limitations

- **Future Replacement**: Drop new transparent limb/head/outfit PNGs or clean SVGs under `public/cartoon/<pack>/`, register their licenses in `assets/registry.json`, and map `CharacterManifest.parts[i].asset` (or per-actor `partAssetOverrides`) plus environment `layerAssetOverrides` — no animation engine changes needed.
- **Current Limitations**:
  1. Development artwork uses clean geometric editorial SVG placeholders (`procedural-svg`) alongside 3 external PNG/SVG proof assets until final artistic packs are commissioned.
  2. Characters are front/three-quarter facing (`scaleX(-1)` horizontal flip for left/right) rather than full 360-degree turnarounds; full turnarounds require separate profile asset swaps per direction clip.
  3. No inverse-kinematics foot-locking constraint on slopes (`y` ground snapping is explicit on stage `y` or `movementPath`).
  4. Offline lip-sync closes mouths cleanly under silence and syncs to amplitude/cues, while text-only lines use a syllable-rhythm heuristic (`estimateTextVisemes`) rather than phoneme ASR.
