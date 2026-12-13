# Legacy creator

Use npm ci and the Node release specified in .nvmrc. Run npm run lint:fix,
npm test, npm run build and npm run build-renderer. Keep both output modes
working. Vercel publishes dist and the renderer consumes a separate build.

Keep the store mirror and Firebase fallback compatible with existing links.
Error reporting and analytics must omit form fields, opening IDs, complete
URLs and request bodies. Reconstruct events from the safe fields in
src/js/extras/telemetry.js. Match the checkout URL origin and iframe window
before using a payment event. Only send amount changes to the checkout origin.

Keep the required Vercel check tied to the lint, test and build sequence in vercel.json. Verify all three stages on the preview before merging.
