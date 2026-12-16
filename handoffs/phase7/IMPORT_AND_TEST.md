# Import & Minimal Verification Test

## 1. Import via Local App or API
Start the local app (`npm run app`), open the **Assets & Packs** tab, and paste your JSON pack manifest (or POST to `http://127.0.0.1:4174/api/assets/import-pack`). Assets are validated and stored under `public/packs/<packId>/` and registered in `assets/registry.json`.

## 2. Swap into Any Character Manifest
Use `withReplacedPartAssets()` or `cartoon.actors[i].assetOverrides` in `storyboard.json` — zero React code edits required.

## 3. Minimal Animation Verification
```bash
npm run typecheck
npm test
npx remotion still CartoonEngineShowcase out/verify-custom-rig.png --frame=45
```
Inspect the rendered PNG against both dark navy (`#081423`) and warm ivory (`#EFE6D5`) backgrounds to confirm clean alpha edges and zero joint gaps.

