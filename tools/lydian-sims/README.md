# Lydian Sims Mode

The default viewer stays in `frontend/public/lydian`. Its existing password gate loads the Studio module. The Sims Mode button then imports a separate scene into a same-origin dialog on demand. Both editors keep their own camera, undo stack and local layout. The first switch uses the nearest corresponding room in the new model. Closing the dialog pauses the second view without discarding its state.

The planner contains hand-modelled furniture and generated materials. Its source and generated assets are public in this repository. It contains no reference photos, passwords or decrypted exports from the original model. Only the original viewer reads the encrypted assets. Do not include any new private files here.

## Development

Run these commands from `tools/lydian-sims` with Node 22.

```sh
npm ci
npm run check
npm run publish-assets
```

The last command regenerates material maps, furniture thumbnails, license notices and the embedded bundle. Commit changes to the source and `frontend/public/lydian/sims` together. The Next.js static production build copies that folder without a second npm install. The site's existing deployment pipeline stays unchanged.

## Verification

Run `npm run build` in `frontend` and serve the exported `build` directory. Open `/lydian/`, unlock normally and check that Studio opens first. Choose Sims Mode, move an object in Floor plan, switch back and confirm the Studio layout is unchanged. Reopen Sims Mode to check the edit. Design links have a `#sims=` fragment. They use the same front door and open a shared design after sign-in.

Dimensions in `src/data.js` and camera positions in `src/views.js` are in inches. The photographic reconstruction and placement are estimates. The plan dimensions are an alternate preset. Adjust measurements before checking tight furniture clearances.
