# NBAR APPARELS — 3D Garment Models Drop-in Directory

Place optimized, Draco-compressed `.glb` or `.gltf` Blender exports of real NBAR APPARELS garments in this folder.

## How to connect a real 3D garment model to a product

1. Export the garment from Blender as `glTF Binary (.glb)` with:
   - Origin near the hanger hook (top center) or center of mass (configurable via `modelScale` / `modelOffsetY`).
   - PBR textures embedded (`BaseColor`, `Normal`, `Roughness`), sized 1024×1024 or 2048×2048 for web performance.
   - Optional pre-baked subtle sway animation clip named `Sway` or `Idle`.
   - Draco mesh compression recommended (target < 2 MB per garment).

2. Place the file here, e.g. `client/public/models/cloud-linen-dress.glb`.

3. Open **Admin Dashboard → Products**, edit the product, and set **3D Model URL** to `/models/cloud-linen-dress.glb`.

The `Garment3D` component automatically loads the `.glb` asset with graceful fallback to the procedural sculpted 3D garment model while loading or if no `.glb` URL is configured.
