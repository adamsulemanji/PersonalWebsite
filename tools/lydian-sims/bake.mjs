import { image, patterns } from "./src/textures.js";
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "node:fs";
globalThis.document = { createElement: () => createCanvas(64, 64) };
mkdirSync("dist/maps", { recursive: true });
for (let pattern of patterns)
  writeFileSync(
    "dist/maps/" + pattern + ".webp",
    image(pattern).image.toBuffer("image/webp", pattern === "floral" ? 94 : 87),
  );
