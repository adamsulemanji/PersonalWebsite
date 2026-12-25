import { createCanvas } from "@napi-rs/canvas";
import { furnished, catalog, piece, rescale, plan } from "./src/data.js";
import { shell } from "./src/home.js";
import { furniture } from "./src/furniture.js";
import { Box3 } from "three";
import assert from "node:assert/strict";
globalThis.document = { createElement: () => createCanvas(64, 64) };
let s = furnished();
console.time("model");
let home = shell(s);
home.update("orbit", -0.95, "auto", { details: true, lighting: true });
let n = 0,
  triangles = 0;
function check(o) {
  const bb = new Box3().setFromObject(o);
  assert(Number.isFinite(bb.min.x + bb.min.y + bb.max.z + bb.max.x));
  o.traverseVisible((c) => {
    if (c.isMesh) {
      n++;
      triangles +=
        (c.geometry.index?.count || c.geometry.attributes.position.count) / 3;
      for (let a of Object.values(c.geometry.attributes))
        assert(a.array.every(Number.isFinite));
    }
  });
}
check(home.root);
for (let i of s.items) check(furniture(i));
console.timeEnd("model");
console.log(n, "submeshes", triangles, "triangles");
for (let k in catalog) check(furniture(piece("test", k, 0, 0)));
rescale(s, { ...plan });
check(shell(s).root);
console.log(
  "Tested",
  s.items.length,
  "pieces,",
  Object.keys(catalog).length,
  "catalog entries and both dimension sets.",
);

// Check camera sight lines against the complete photo-based layout.
import { shots, setStation } from "./src/views.js";
import { bounds } from "./src/data.js";
import { PerspectiveCamera, Vector3, Raycaster } from "three";
const layout = furnished(),
  scene = shell(layout),
  meshes = [];
scene.update("walk", 0, "full", { details: true, lighting: true });
for (const group of [scene.root, ...layout.items.map(furniture)]) {
  group.updateMatrixWorld(true);
  group.traverseVisible((q) => {
    if (q.isMesh && !q.material.transparent) meshes.push(q);
  });
}
const camera = new PerspectiveCamera(66, 1.6, 0.65, 2600),
  ray = new Raycaster();
for (let i = 0; i < shots.length; i++) {
  const v = { eye: new Vector3() };
  setStation(v, bounds(layout.dimensions), i);
  camera.position.copy(v.eye);
  camera.rotation.set(v.pitch, -v.yaw, 0, "YXZ");
  camera.updateMatrixWorld();
  for (const x of [0, -0.53, 0.53])
    for (const y of [0, -0.48, 0.48]) {
      ray.setFromCamera({ x, y }, camera);
      const hit = ray.intersectObjects(meshes, false)[0];
      assert(
        hit && hit.distance > 12,
        `Obstruction in ${shots[i][0]} at ${x}, ${y}`,
      );
    }
}
console.log(
  "Checked nine sight lines at each of",
  shots.length,
  "camera stations.",
);
