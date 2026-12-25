// Run this from tools/lydian-sims. Bundle locally so CI just serves static files.
import { readFileSync, writeFileSync, cpSync, mkdirSync } from "node:fs";
const dest = "../../frontend/public/lydian/sims/";
mkdirSync(dest, { recursive: true });
for (const file of [
  "style.css",
  "mark.svg",
  "dm.woff2",
  "licenses.txt",
  "maps",
  "pieces",
])
  cpSync("dist/" + file, dest + file, { recursive: true });
const html = readFileSync("dist/index.html", "utf8").replace(
  "<head>",
  '<head><base href="/lydian/sims/"><meta name="referrer" content="no-referrer">',
);
writeFileSync(
  dest + "shell.js",
  "export const shell=" + JSON.stringify(html) + ";\n",
);
// Clear whitespace in shader strings that would otherwise trigger git apply warnings.
const bundle = readFileSync("dist/studio.js", "utf8").replace(/[ \t]+$/gm, "");
writeFileSync(dest + "studio.js", bundle);
