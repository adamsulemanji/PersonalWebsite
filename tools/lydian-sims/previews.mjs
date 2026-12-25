// Offline supersampled orthographic images keep the catalog instant on mobile.
import * as T from "three";
import { createCanvas } from "@napi-rs/canvas";
import { catalog, piece } from "./src/data.js";
import { furniture } from "./src/furniture.js";
import { mkdirSync, writeFileSync } from "node:fs";
globalThis.document = { createElement: () => createCanvas(1, 1) };
mkdirSync("dist/pieces", { recursive: true });
const W = 640,
  H = 480;
const view = new T.Matrix4().makeRotationFromEuler(new T.Euler(0.47, -0.59, 0));
const texels = new Map();
for (let key in catalog) {
  const piece3 = furniture(piece("one", key, 0, 0));
  const scene = createCanvas(W, H),
    ctx = scene.getContext("2d"),
    pixels = ctx.createImageData(W, H),
    data = pixels.data;
  const z = new Float32Array(W * H).fill(-Infinity);
  const parts = [],
    bounds = new T.Box3();
  piece3.traverse((obj) => {
    if (!obj.isMesh || obj.userData.shadow) return;
    const geo = obj.geometry.clone().applyMatrix4(view);
    geo.computeBoundingBox();
    bounds.union(geo.boundingBox);
    parts.push([geo, obj.material]);
  });
  const center = bounds.getCenter(new T.Vector3()),
    size = bounds.getSize(new T.Vector3());
  const scale = Math.min(
    (W - 64) / size.x,
    (H - 50) / size.y,
    470 / Math.max(catalog[key].w, catalog[key].d),
  );
  for (let [geo, m] of parts) {
    let attr = geo.attributes,
      c = m.color.clone().convertLinearToSRGB(),
      im = m.map?.image,
      pix;
    if (im) {
      if (!texels.has(im))
        texels.set(
          im,
          im.getContext("2d").getImageData(0, 0, im.width, im.height).data,
        );
      pix = texels.get(im);
    }
    const verts = Array.from({ length: attr.position.count }, (_, i) => {
      let a = new T.Vector3().fromBufferAttribute(attr.position, i).sub(center);
      let n = new T.Vector3().fromBufferAttribute(attr.normal, i).normalize();
      return [
        W / 2 + a.x * scale,
        H / 2 - a.y * scale,
        a.z,
        attr.uv.getX(i),
        attr.uv.getY(i),
        0.78 + 0.27 * n.y + 0.13 * n.z - 0.087 * n.x,
      ];
    });
    const ix = geo.index?.array || verts.map((_, i) => i);
    for (let j = 0; j < ix.length; j += 3) {
      const a = verts[ix[j]],
        b = verts[ix[j + 1]],
        e = verts[ix[j + 2]];
      let u = b[0] - a[0],
        v = b[1] - a[1],
        s = e[0] - a[0],
        t = e[1] - a[1],
        det = u * t - v * s;
      if (Math.abs(det) < 0.001 || (det > 0 && m.side === T.FrontSide))
        continue;
      let x0 = Math.floor(Math.min(a[0], b[0], e[0])),
        x1 = Math.ceil(Math.max(a[0], b[0], e[0]));
      let y0 = Math.floor(Math.min(a[1], b[1], e[1])),
        y1 = Math.ceil(Math.max(a[1], b[1], e[1]));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          let B = ((x - a[0]) * t - (y - a[1]) * s) / det,
            E = ((y - a[1]) * u - (x - a[0]) * v) / det,
            A = 1 - B - E;
          if (A < -0.00001 || B < -0.00001 || E < -0.00001) continue;
          let pos = y * W + x,
            depth = A * a[2] + B * b[2] + E * e[2];
          if (depth < z[pos]) continue;
          z[pos] = depth;
          let f = A * a[5] + B * b[5] + E * e[5],
            j = pos * 4,
            k = 0;
          if (pix) {
            let xx = (A * a[3] + B * b[3] + E * e[3]) * im.width,
              yy = (1 - A * a[4] - B * b[4] - E * e[4]) * im.height;
            k =
              4 *
              ((Math.floor(yy + im.height) % im.height) * im.width +
                (Math.floor(xx + im.width) % im.width));
          }
          data[j] = c.r * f * (pix ? pix[k] : 255);
          data[j + 1] = c.g * f * (pix ? pix[k + 1] : 255);
          data[j + 2] = c.b * f * (pix ? pix[k + 2] : 255);
          data[j + 3] = 255;
        }
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const out = createCanvas(240, 180),
    g = out.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.shadowColor = "rgba(48,28,10,.19)";
  g.shadowBlur = 7;
  g.shadowOffsetY = 5;
  g.drawImage(scene, 0, 0, 240, 180);
  writeFileSync("dist/pieces/" + key + ".webp", out.toBuffer("image/webp", 91));
}
