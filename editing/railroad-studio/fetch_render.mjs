// Kept as a compatibility command: the verified movie now ships in the Git checkout.
// No GitHub credentials, API downloads, Python, or FFmpeg are needed for movie playback.
import { ensureDeliveryBundle, DELIVERY } from "./delivery.mjs";
if (!ensureDeliveryBundle())
  throw Error(
    "The tracked delivery bundle is missing. Pull the current working branch first.",
  );
console.log(
  "Verified bundled full movie and restored comparison evidence:",
  DELIVERY,
);
