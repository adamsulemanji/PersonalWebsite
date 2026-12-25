import { build } from "esbuild";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2021",
  outfile: "dist/studio.js",
  legalComments: "inline",
});
copyFileSync(
  "node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  "dist/dm.woff2",
);
for (const f of ["index.html", "style.css", "mark.svg"])
  copyFileSync("src/" + f, "dist/" + f);
writeFileSync(
  "dist/licenses.txt",
  [
    "three/LICENSE",
    "@fontsource-variable/dm-sans/LICENSE",
    "lucide/LICENSE",
    "fflate/LICENSE",
  ]
    .map((f) => f + "\n" + readFileSync("node_modules/" + f))
    .join("\n\n"),
);
