# Nautilus XPLOAD 3D configurator

## What this branch adds
- An isolated `product.nautilus-xpload` product template.
- A dedicated Liquid section with independent frame and upholstery swatches.
- A Three.js GLB viewer with drag-to-orbit, wheel/pinch zoom, reset and fullscreen controls. It does not auto-rotate.
- Dawn's `product-form.js` integration. Frame Color and Upholstery Color are submitted as Shopify line-item properties, alongside the selected existing variant and quantity.
- Product variants are read from the product and remain the Shopify variant/price source; finish selections do not create duplicate variants.

## Supplied model inspection
The supplied `3D.zip` contains 15 GLBs. The static setup model `press-setup-5ft-02in-web.glb` has distinct mesh nodes:
- Frame group: `Frame`, `PressArms`, `ConnectingRods`, `LoadLevers`, `BackrestHoleRail`, `BackrestSupportSleeve`, `Sliding Seat Carriage`, `Left Lower Side Rod`, `Right Lower Side Rod`.
- Upholstery group: `Seat`, `Backrest`.
- Separate fixed parts: `BackrestLockPin`, `Locking Pin Shaft`, `Pin Guide Collar`.

The setup model's frame and upholstery mesh primitives share the same original GLB material index, but they are separate mesh nodes. The viewer clones the material per target mesh before applying a finish, so frame changes do not recolor the seat/backrest and upholstery changes do not recolor the frame. It retains each material's texture maps. The GLB does not expose a separately named handle/grip mesh; inspect the final render and, if grips are part of a frame mesh such as `PressArms`, split those grip surfaces into their own mesh/material in the 3D authoring tool before release. The current code intentionally does not apply a CSS/image overlay.

## Activate in Shopify
1. Upload `3D/press-setup-5ft-02in-web.glb` from the supplied ZIP to **Content > Files** in Shopify.
2. Copy its direct Shopify CDN URL.
3. Open the Nautilus product in the theme editor and assign template **product.nautilus-xpload**.
4. In the Nautilus 3D Configurator section settings, paste the GLB URL.
5. Check that the frame mesh matches and upholstery mesh matches settings remain:
   - Frame: `frame,pressarms,connectingrods,loadlevers,backrestholerail,backrestsupport,carriagecrosspieces,leftlowersiderod,rightlowersiderod`
   - Upholstery: `seat,backrest`
6. Configure or remove color blocks to match the actual finishes the merchant offers.

The Shopify Files upload is intentionally not committed to Git: GLB binaries are served from Shopify's CDN, not bundled into the theme repository.

## Important release checks
- Assign this template only to the Nautilus XPLOAD Presses product; the existing default `product.json` is not changed.
- Confirm the direct GLB URL is publicly readable.
- Verify the actual model's material appearance under every offered finish. Color swatches are configurable; the supplied upholstery image sheet does not establish official color names, so the preset names are examples until confirmed by the merchant.
- Test cart drawer and cart page, variant selection, quantity, mobile drag/zoom and fullscreen in the target store. A GitHub branch commit alone does not publish or activate the theme.
