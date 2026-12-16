# GeoStudio — GPT / External Asset Generation Brief (Phase 6E)

Exported directly from the real GeoStudio schemas (`src/cartoon/characterSchema.ts`, `src/cartoon/expressions.ts`, `src/cartoon/lipSync.ts`, `src/archival/archivalSchema.ts`, `src/theme/themes.ts`, and `POST /api/assets/import-pack`).

## 1. Visual Direction (Hand-Drawn Editorial Caricature)
- **Style**: Hand-drawn editorial documentary illustration with organic ink contours, controlled line-weight variation, restrained hatching/paper texture, broad readable color shapes, and 1–2 shadow levels.
- **Identity & Expressions**: Expressive brows, eyes, noses, mouths, hair, and recognizable silhouettes—avoid identical generic faces. Reduce tiny facial lines and dense camouflage patterns in full-body shots.
- **Transparency**: Export cutouts as true **RGBA PNG** (verified alpha channel—never bake a checkerboard pattern into pixels) or clean editable **SVG** (no `<script>`, no inline event handlers, no raster wrapped inside SVG).
- **Joint Overlap**: Leave 15–20% hidden rounded overlap behind rotating joints (shoulders, elbows, hips, knees, neck) so Forward Kinematics rotation never opens visible gaps.

## 2. Exact 21-Slot Cartoon Rig (`RIG_PART_IDS`)
Derived directly from `src/cartoon/characterSchema.ts`:

| Layer Group | Part IDs (`RIG_PART_IDS`) | Recommended Canvas (px) | Pivot Convention |
| --- | --- | --- | --- |
| Core & Outfit | `torso`, `clothing` | `160 × 180` | Center-bottom waist / hip root (`80, 140`) |
| Head & Face | `head`, `hair`, `eyes`, `eyebrows`, `mouth`, `accessory` | `160 × 160` | Neck base (`80, 134`) for `head`; aligned face-center (`80, 84`) for `eyes`/`eyebrows`/`mouth` |
| Left Arm | `upperArmL`, `forearmL`, `handL` | `80 × 110` / `60 × 60` | Top-center joint (`40, 16`) |
| Right Arm | `upperArmR`, `forearmR`, `handR` | `80 × 110` / `60 × 60` | Top-center joint (`40, 16`) |
| Left Leg | `upperLegL`, `lowerLegL`, `footL` | `80 × 120` / `90 × 50` | Top-center hip/knee (`40, 16`), ankle (`30, 18`) |
| Right Leg | `upperLegR`, `lowerLegR`, `footR` | `80 × 120` / `90 × 50` | Top-center hip/knee (`40, 16`), ankle (`30, 18`) |
| Held Prop | `heldObject` | `140 × 140` | Grip handle point (`70, 70`) |

### Supported Expressions (`CARTOON_EXPRESSIONS`)
`neutral`, `happy`, `angry`, `sad`, `surprised`, `confused`, `worried`, `determined`, `skeptical`, `laughing`.

### Supported Mouth Visemes (`VISEME_SHAPES`)
`rest`, `A`, `E`, `O`, `M`, `F`, `L`, `wide`.

## 3. Backgrounds & Archival Plates
- **Parallax Layers**: Minimum `2200 × 1240` px (or `>= 1.12x` scale bleed over `1920 × 1080`) so horizontal/vertical parallax never exposes blank canvas edges.
- **Max Texture Size**: Keep raster textures `<= 2048px` on the longest edge for 16 GB RAM compatibility.
- **Provenance**: Separate authentic archival photos (`authenticity: 'authentic-archival'`) from generated illustrations (`'generated-illustration'`) and demonstration layouts (`'demonstration-layout'`).

## 4. Importable Asset Pack Example (`POST /api/assets/import-pack`)
```json
{
  "packId": "narrator-handdrawn-v1",
  "assets": [
    {
      "id": "narrator-head-v1",
      "type": "cartoon-part-png",
      "filename": "narrator-head.png",
      "source": "External Illustration / ChatGPT Work (Owner-supplied)",
      "license": "Owner-Generated Project Asset",
      "attribution": "GeoStudio Original Character Art",
      "contentBase64": "<BASE64_RGBA_PNG_DATA>"
    }
  ]
}
```
After importing, swap any character slot via `withReplacedPartAssets()` or `cartoon.actors[i].assetOverrides` with zero code edits.

