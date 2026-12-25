import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";
import { image, shadowMap } from "./textures.js";
const mats = new Map();
export const black = "#27272a",
  white = "#fffdf5",
  brass = "#c69b5b",
  nickel = "#bcbec0";
export function mat(c, tex, options = {}) {
  if (c?.isMaterial) return c;
  const key = JSON.stringify([c, tex, options]);
  if (mats.has(key)) return mats.get(key);
  const m = new T.MeshStandardMaterial({
    color: c,
    roughness: 0.8,
    metalness: 0,
    ...(tex ? { map: image(tex) } : {}),
    ...options,
  });
  mats.set(key, m);
  return m;
}
export const metal = () =>
  mat("#ffffff", "steel", { metalness: 0.25, roughness: 0.32 });
export const glass = () =>
  mat("#a8d9dc", null, {
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: T.DoubleSide,
    roughness: 0.14,
  });
export const chrome = () =>
  mat("#c3c2bf", null, { metalness: 0.38, roughness: 0.25 });
export const wood = (c) => mat(c, "oak");
export const cloth = (c) => mat(c, "linen");
export const lightMat = () =>
  mat("#fff7dc", null, { emissive: 0xffd598, emissiveIntensity: 0.5 });
export function group(p, x = 0, y = 0, z = 0, ang = 0) {
  let a = new T.Group();
  a.position.set(x, y, z);
  a.rotation.y = (ang * Math.PI) / 180;
  p?.add(a);
  return a;
}
export function put(p, geo, c, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat(c));
  p.add(m);
  m.position.set(x, y, z);
  m.castShadow = !m.material.transparent;
  m.receiveShadow = !m.material.transparent;
  return m;
}
export function box(p, c, x, y, z, w, h, d, r = 0, n = 2) {
  let g =
    r > 0 ? new RoundedBoxGeometry(w, h, d, n, r) : new T.BoxGeometry(w, h, d);
  return put(p, g, c, x, y, z);
}
export function ball(p, c, x, y, z, w, h, d, s = 16) {
  return put(
    p,
    new T.SphereGeometry(1, s, Math.max(8, s / 2)).scale(w / 2, h / 2, d / 2),
    c,
    x,
    y,
    z,
  );
}
export function cyl(p, c, x, y, z, r, h, rt = r, s = 24) {
  return put(p, new T.CylinderGeometry(rt, r, h, s), c, x, y, z);
}
export function rod(p, c, a, b, r = 0.35, s = 10) {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    m = A.clone().lerp(B, 0.5),
    l = B.clone().sub(A);
  const mesh = cyl(p, c, ...m.toArray(), r, l.length(), r, s);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), l.normalize());
  return mesh;
}
export function tube(p, c, pts, r = 0.25, loop = false, n = 22) {
  let path = new T.CatmullRomCurve3(
    pts.map((a) => new T.Vector3(...a)),
    loop,
  );
  return put(p, new T.TubeGeometry(path, n, r, 7, loop), c);
}
export function ring(p, c, x, y, z, r, t = 0.25, flat = false) {
  const o = put(p, new T.TorusGeometry(r, t, 8, 32), c, x, y, z);
  if (flat) o.rotation.x = -Math.PI / 2;
  return o;
}
export function legs(p, c, w, d, h, t = 1.35, slant = 0.75) {
  for (let a of [-1, 1])
    for (let b of [-1, 1])
      rod(
        p,
        c,
        [a * (w / 2 + slant), 0.4, b * (d / 2 + slant)],
        [(a * w) / 2, h, (b * d) / 2],
        t / 2,
      );
}
export function shade(p, x, y, z, w, d, opacity = 0.3, blur = 21) {
  const obj = new T.Mesh(
    new T.PlaneGeometry(w * 1.4, d * 1.4),
    new T.MeshBasicMaterial({
      map: shadowMap(w, d, blur),
      depthWrite: false,
      transparent: true,
      opacity,
    }),
  );
  obj.rotation.x = -Math.PI / 2;
  obj.position.set(x, y, z);
  p.add(obj);
  obj.userData.shadow = true;
  obj.renderOrder = 1;
  return obj;
}
// Merge the many small parts with matching finishes. Keep selectable pieces separate.
export function pack(root, transform) {
  root.updateWorldMatrix(true, true);
  let inv = root.matrixWorld.clone().invert(),
    sets = new Map();
  root.traverse((m) => {
    if (!m.isMesh) return;
    let g = m.geometry;
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    if (transform) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++)
        p.setXYZ(i, ...transform(p.getX(i), p.getY(i), p.getZ(i)));
      p.needsUpdate = true;
    }
    if (!g.index) g = mergeVertices(g);
    if (!sets.has(m.material)) sets.set(m.material, { gs: [], m });
    sets.get(m.material).gs.push(g);
  });
  root.clear();
  for (let [c, { gs, m }] of sets) {
    const g = gs.length > 1 ? mergeGeometries(gs, false) : gs[0];
    const mesh = put(root, g, c);
    mesh.userData = m.userData;
    mesh.renderOrder = m.renderOrder;
    mesh.castShadow = m.castShadow;
    mesh.receiveShadow = m.receiveShadow;
    g.computeBoundingBox();
  }
  return root;
}
export function dispose(o) {
  o.traverse((m) => {
    if (m.isMesh) {
      m.geometry.dispose();
      if (m.userData.shadow) m.material.dispose();
    }
  });
  o.removeFromParent();
}
export function pressed(p, c, x, y, z, w, h, d, k = 0.18, extra = 0) {
  // Broad, slightly convex faces with rounded corners and fine edge folds.
  let geo = new T.BoxGeometry(1, 1, 1, 14, 10, 12),
    pos = geo.attributes.position;
  const size = [w, h, d];
  for (let i = 0; i < pos.count; i++) {
    let a = [pos.getX(i) * 2, pos.getY(i) * 2, pos.getZ(i) * 2];
    const v = a.map(
      (q) => Math.sign(q) * Math.sin((Math.abs(q) * Math.PI) / 2),
    );
    const R = size.map((s) => Math.min(s * 0.46, Math.min(w, h, d) * k));
    const delta = v.map((q, j) => (Math.abs(q) - 1) * size[j] * 0.5 + R[j]);
    const len = Math.hypot(...delta.map((q, j) => Math.max(q, 0) / R[j])) || 1;
    const t = v.map(
      (q, j) =>
        Math.sign(q) *
        (0.5 * size[j] * Math.abs(q) - Math.max(delta[j], 0) * (1 - 1 / len)),
    );
    const [u, b, l] = v;
    t[1] += b * (1 - u * u) * (1 - l * l) * h * 0.074;
    t[2] += l * (1 - u * u) * (1 - b * b) * d * 0.062;
    if (extra) {
      t[1] +=
        extra *
        (0.34 * Math.cos(u * 13 + l * 2) * Math.sin(l * 11 + u * 3) +
          0.15 * Math.sin(u * 24 + l * 25));
      t[2] += extra * Math.sin(u * 22 + b * 3) * l * 0.2;
    }
    pos.setXYZ(i, ...t);
  }
  geo.computeVertexNormals();
  return put(p, geo, c, x, y, z);
}
export function faucet(p, x, y, z, bath = false) {
  let s = bath ? 0.53 : 1;
  cyl(p, chrome(), x, y + 2, z, 1, 5, 0.96);
  tube(
    p,
    chrome(),
    [
      [x, y + 3, z],
      [x, y + 10 * s, z],
      [x, y + 14 * s, z + 4 * s],
      [x, y + 13 * s, z + 8 * s],
      [x, y + 10 * s, z + 9 * s],
    ],
    0.53,
  );
  rod(p, chrome(), [x, y + 4, z], [x + 3, y + 4.6, z], 0.35);
}
export function leaves(p, x, y, z, h, c = "#587744", n = 20) {
  let green = mat(c, "linen", { side: T.DoubleSide }),
    t = mat(c, null, { side: T.DoubleSide });
  for (let i = 0; i < n; i++) {
    let a = i * 2.4,
      r = (0.3 + (0.7 * (i % 6)) / 5) * h * 0.43,
      b = h * (0.48 + (0.44 * (i % 7)) / 6);
    let end = [
      x + Math.sin(a) * r * 0.7,
      y + b * 0.91,
      z + Math.cos(a) * r * 0.7,
    ];
    rod(p, "#516337", [x, y, z], end, (0.03 * h) / 12 + 0.045, 5);
    let leaf = ball(
      p,
      i % 2 ? t : green,
      ...end,
      h * 0.15,
      h * 0.38,
      h * 0.035,
      10,
    );
    leaf.rotation.order = "YXZ";
    leaf.rotation.y = a;
    leaf.rotation.x = 0.72 + (i % 5) * 0.23;
  }
}
