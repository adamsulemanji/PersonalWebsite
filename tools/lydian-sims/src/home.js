import * as T from "three";
import {
  box,
  ball,
  cyl,
  rod,
  ring,
  tube,
  pressed,
  group,
  legs,
  pack,
  mat,
  put,
  cloth,
  wood,
  black,
  white,
  brass,
  metal,
  chrome,
  lightMat,
  glass,
  leaves,
  shade,
  faucet,
} from "./shape.js";
import { bounds, rad } from "./data.js";
import { image, random } from "./textures.js";
function pull(p, x, y, z, len = 5, horizontal = true) {
  let dx = horizontal ? len * 0.5 : 0,
    dy = horizontal ? 0 : len * 0.5;
  for (let a of [-1, 1])
    rod(
      p,
      chrome(),
      [x + dx * a, y + dy * a, z],
      [x + dx * a, y + dy * a, z + 1.12],
      0.19,
    );
  rod(p, chrome(), [x - dx, y - dy, z + 1.1], [x + dx, y + dy, z + 1.1], 0.26);
}
function cabinet(p, c, x, y, w, h, d, n = 2, drawers = 0) {
  const body = h - (drawers === 1 ? 7 : 0);
  box(p, "#62584e", x, y + body / 2, -d / 2 - 1, w - 0.15, body - 0.1, d - 1);
  if (drawers) {
    for (let i = 0; i < drawers; i++) {
      const f = drawers === 1 ? 7 : h / drawers,
        cy = y + h - (i + 0.5) * f;
      box(p, c, x, cy, -0.26, w - 0.19, f - 0.2, 1.2, 0.11, 1);
      pull(p, x, cy, 0.34);
    }
    if (drawers > 1) return;
    h -= 7;
  }
  for (let j = 0; j < n; j++) {
    let xx = x - w / 2 + (w / n) * (j + 0.5);
    box(p, c, xx, y + h / 2, -0.25, w / n - 0.25, h - 0.22, 1.22, 0.11, 1);
    pull(
      p,
      xx + (j % 2 ? 1 : -1) * (2.1 - w / n / 2),
      y + (y >= 50 ? 4 : h - 4),
      0.4,
      4.8,
      false,
    );
  }
}
function sink(p, top, x, w, d, y, sw, sd, bath = false) {
  let depth = d / 2 + 1.5;
  const finish = bath ? "#ece5dc" : metal(),
    center = -d / 2 + 1.5;
  for (let a of [-1, 1])
    box(
      p,
      top,
      x + ((w + sw) / 4) * a,
      y,
      center,
      (w - sw) / 2,
      1.5,
      d + 1,
      0.18,
      1,
    );
  const strip = (d + 1 - sd) / 2;
  for (let a of [-1, 1]) {
    box(p, top, x, y, center + (a * (sd + strip)) / 2, sw, 1.5, strip, 0.15, 1);
    box(p, finish, x + (sw / 2) * a, y - 3, center, 0.25, 6, sd);
    box(p, finish, x, y - 3, center + (sd / 2) * a, sw, 6, 0.25);
  }
  box(p, bath ? "#e2dacf" : "#878782", x, y - 5.7, center, sw, 0.65, sd, 0.31);
  cyl(p, chrome(), x, y - 5.18, center, 1.4, 0.3);
  faucet(p, x, y + 0.74, center - sd / 2 - 2.25, bath);
}
function kitchen(base, upper, returnWall, lights, detail, f) {
  const low = f.cabinets,
    hi = f.upper,
    top = f.counter,
    tile = mat("#f6f4ef", "tile"),
    steel = metal();
  // Local X follows the kitchen run, local Z points out from the wall.
  const p = group(base, 217, 0, 0, -90),
    u = group(upper, 217, 0, 0, -90),
    access = group(detail, 217, 0, 0, -90);
  box(p, "#403933", 263, 2, -13, 168, 4, 20);
  box(p, "#665b52", 336, 18, -11.9, 23.8, 33.6, 22.93);
  box(p, "#696662", 196, 35, -10, 35.4, 70, 27);
  for (let a of [-1, 1]) {
    box(p, steel, 196 + a * 8.85, 46, 5, 17.41, 46, 3, 1);
    pull(p, 196 + a * 2, 43, 6.5, 27, false);
  }
  box(p, steel, 196, 12, 5, 35.44, 21, 3, 1.2);
  pull(p, 196, 20, 6.5, 28);
  cabinet(u, low, 196, 70, 36, 24, 24);
  cabinet(p, low, 223, 3, 18, 48, 24, 1);
  cabinet(u, low, 223, 51, 18, 43, 24, 1);
  box(p, steel, 244, 19, 0.2, 23.7, 31.9, 1.5, 0.34);
  pull(p, 244, 32, 1.2, 20);
  cabinet(p, low, 274, 3, 36, 32, 24, 2, 1);
  cabinet(p, low, 299, 3, 14, 32, 24, 1, 4);
  cabinet(p, low, 315, 3, 18, 32, 24, 1, 1);
  box(p, top, 244, 35.25, -11, 24, 1.5, 26, 0.3);
  sink(p, top, 274, 36, 25, 35.25, 27, 15);
  box(p, top, 320, 35.25, -11, 56, 1.5, 26, 0.28);
  box(p, tile, 290, 50, -23.74, 116, 28, 0.42);
  const high = group(u, 0, 0, -10.8);
  cabinet(high, hi, 244, 54, 24, 40, 13, 2);
  cabinet(high, hi, 274, 65, 36, 29, 13, 2);
  cabinet(high, hi, 312, 54, 40, 40, 13, 3);
  const q = group(base, 0, 0, 324, 180),
    v = group(returnWall, 0, 0, 324, 180);
  box(q, "#453930", -185, 2, -13, 60, 4, 21);
  box(q, low, -185, 17.99, -23.5, 60, 31, 0.87);
  cabinet(q, low, -161.5, 3, 13, 32, 24, 1, 1);
  cabinet(q, low, -206.5, 3, 17, 32, 24, 1, 1);
  for (let [x, w] of [
    [-161.5, 13],
    [-206.5, 17],
  ])
    box(q, top, x, 35.25, -11, w, 1.5, 26, 0.28);
  box(v, tile, -190, 50, -23.4, 71, 28, 1);
  const far = group(v, 0, 0, -11, 0);
  cabinet(far, hi, -161.5, 54, 13, 40, 13, 1);
  cabinet(far, hi, -183, 73, 30, 21, 13);
  cabinet(far, hi, -213, 54, 30, 40, 13);
  box(v, steel, -183, 64, -15.5, 30, 17, 17, 0.55);
  box(v, "#1f2121", -183, 64, -6.85, 26, 12, 0.34, 0.18);
  box(v, mat("#fafafa", "tv"), -186, 64, -6.5, 18.8, 10, 0.54, 0.22);
  pull(v, -174, 64, -6.22, 11, false);
  box(q, steel, -183, 18, -9.5, 29.65, 34, 27, 1);
  box(q, "#272528", -183, 17, 4, 28.6, 22, 1.1, 0.5);
  box(q, mat("#fff", "tv"), -183, 17, 4.6, 23, 16, 0.38, 0.15);
  pull(q, -183, 27, 4.74, 26);
  box(q, black, -183, 35, -9, 30, 1.45, 25);
  for (let z of [-15, -3])
    for (let x of [-190, -176]) {
      ring(q, "#5a5552", x, 36, z, 4.4, 0.45, true);
      cyl(q, "#3e3d3d", x, 36, z, 2.3, 0.5);
      for (let a of [-1, 1])
        rod(
          q,
          "#494749",
          [x + a * 5, 36.5, z - 4],
          [x - a * 5, 36.5, z + 4],
          0.24,
        );
    }
  for (let i = 0; i < 5; i++)
    cyl(q, metal(), -194 + i * 5.5, 32, 4.8, 1.16, 1.42).rotation.x = 1.57;
  box(q, steel, -183, 40, -21.5, 29.8, 9.4, 3, 0.6);
  box(q, black, -183, 41, -19.8, 12, 4, 0.34);
  for (let x of [-188, -186.8, -185.6, -180.4, -179.2, -178])
    for (let y of [40.15, 41.21])
      box(q, "#adaea6", x, y, -19.6, 0.63, 0.21, 0.1);
  box(q, "#84b5be", -183, 41.4, -19.6, 2.78, 0.81, 0.1);
  for (let x of [-172.6, -171.39, -170.18])
    for (let y of [60, 61.51, 63.02, 64.53, 66.04])
      box(v, "#ababa9", x, y, -6.54, 0.58, 0.38, 0.22);
  box(v, "#374047", -171.39, 67.86, -6.59, 3.66, 1.14, 0.26);
  // Freestanding island and waterfall end panels
  for (let z of [212, 277]) {
    box(base, white, 150, 17.5, z, 28.5, 35, 3, 0.22);
    box(base, white, 150, 2, z, 29.4, 4, 3.5, 0.19);
    box(base, "#ddd7cc", 150, 27, z + (z < 240 ? -1.6 : 1.6), 2.8, 4.6, 0.22);
  }
  box(base, low, 150, 18, 264, 27.5, 33, 23);
  const store = group(base, 164, 0, 264, 90);
  cabinet(store, low, 0, 3, 22, 31, 24, 1, 1);
  box(base, top, 150, 35.22, 244.5, 31, 1.56, 70, 0.43);
  for (let z of [227, 258]) {
    cyl(lights, chrome(), 150, 117, z, 2.4, 1);
    cyl(lights, black, 150, 99, z, 0.13, 37);
    put(
      lights,
      new T.SphereGeometry(4.75, 32, 20, 0, Math.PI * 2, 0, 2.41),
      "#a88a76",
      150,
      80,
      z,
    );
    cyl(lights, lightMat(), 150, 76.44, z, 3.08, 0.25, 3.2, 32);
  }
}
function bathroom(p, u, f) {
  const v = group(p, 0, 0, 327, 180),
    up = group(u, 0, 0, 327, 180);
  cabinet(v, f.cabinets, -56, 3, 32, 31, 21, 2, 1);
  cabinet(v, f.cabinets, -80, 3, 16, 31, 21, 1, 3);
  box(v, "#4d453d", -65, 1.5, -12, 46, 3, 17);
  sink(v, f.counter, -57, 34, 22, 34.6, 18, 12, true);
  box(v, f.counter, -81, 34.6, -9.5, 14, 1.5, 23, 0.23);
  box(v, f.counter, -64, 37, -20, 48, 3.4, 1);

  box(up, chrome(), -60, 60, -20, 38, 40, 1.35, 0.5);
  box(up, mat("#fff", "mirror"), -60, 60, -19.24, 35.5, 37.5, 0.4);
  box(up, lightMat(), -61, 86, -17, 32, 2.1, 2, 0.73);
  rod(u, chrome(), [2, 48, 291], [2, 48, 315], 0.48);
  for (let z of [291, 315]) rod(u, chrome(), [0, 48, z], [2, 48, z], 0.63);
  box(p, white, 17, 21, 343, 17, 16, 8.7, 2);
  box(p, white, 17, 29, 343, 17.7, 1.8, 9.5, 0.85);
  ball(p, "#eeeae2", 17, 8, 333, 13, 18, 21);
  ball(p, white, 17, 14.5, 329, 16.5, 8, 22, 26);
  ball(p, "#f5f2eb", 17, 18, 329, 16, 2.3, 22.6, 28);
  box(p, white, 24, 2.5, 261, 47, 5, 41, 1.2);
  box(p, "#e9e8e0", 24, 5, 261, 43, 1, 37, 0.4);
  cyl(p, chrome(), 24, 5.7, 261, 2.1, 0.25);
  const tile = mat("#fdfbf3", "subway");
  box(p, tile, 24, 43, 241.5, 48, 85, 1);
  box(p, tile, 0.54, 43, 261, 1, 85, 41);
  box(p, tile, 47.5, 43, 261, 1, 85, 41);
  for (let i of [0, 1]) {
    box(p, glass(), 12 + i * 24, 40, 281, 23.8, 70, 0.45);
    rod(p, chrome(), [i * 24 + 0.12, 5, 281], [i * 24 + 0.12, 75, 281], 0.22);
  }
  box(p, white, 24, 5.4, 281, 48, 2, 2);
  pull(p, 21, 41, 281, 9, false);
  tube(
    p,
    chrome(),
    [
      [2, 76, 261],
      [8, 76, 261],
      [11, 74, 261],
    ],
    0.6,
  );
  cyl(p, chrome(), 11.4, 73.8, 261, 2.8, 1.4).rotation.z = 0.6;
  ball(p, chrome(), 1, 44, 261, 2, 7, 7);
}
function garment(parent, x, y, z, length, c, i, turn) {
  const p = group(parent, x, y, z, turn + Math.cos(i * 1.7) * 2),
    fabric = cloth(c);
  tube(
    p,
    chrome(),
    [
      [0.83, 0.12, 0],
      [0.48, 0.89, 0],
      [-0.52, 0.86, 0],
      [-0.82, 0.06, 0],
      [0, -1.3, 0],
      [0, -2.64, 0],
    ],
    0.094,
    false,
    12,
  );
  tube(
    p,
    black,
    [
      [-8, -5, 0],
      [-5, -4, 0],
      [0, -2.7, 0],
      [5, -4, 0],
      [8, -5, 0],
    ],
    0.18,
    false,
    10,
  );
  const geo = new T.CylinderGeometry(1, 1, 1, 32, 10, true),
    a = geo.attributes.position;
  for (let k = 0; k < a.count; k++) {
    const t = 0.5 - a.getY(k),
      u = a.getX(k),
      v = a.getZ(k),
      s = t < 0.12 ? 0.32 + t * 5.4 : 1;
    const fold =
      0.31 * Math.sin(u * 14 + i + t * 0.8) + 0.16 * Math.cos(u * 23 - t);
    a.setXYZ(
      k,
      u * s * (8.3 + 0.49 * Math.sin(t * 6 + i)),
      -3.1 - length * t - 0.75 * u * u + 0.26 * Math.sin(u * 10 + i) * t,
      v * s * (1.2 + fold) + 0.26 * Math.cos(t * 4 + i),
    );
  }
  geo.computeVertexNormals();
  put(p, geo, mat(c, "linen", { side: T.DoubleSide }));
  for (let sign of [-1, 1]) {
    const drop = i % 3 ? 9 : 17;
    box(
      p,
      fabric,
      sign * 7.61,
      -5.3 - drop / 2,
      0,
      3.9,
      drop,
      2.5,
      1.2,
      1,
    ).rotation.z = sign * 0.109;
  }
}
function closet(p, content, doorTrim) {
  let r = random();
  for (let y of [4, 18, 32, 46, 60, 74, 87])
    box(p, white, 50, y, 163, 18, 1.2, 16);
  for (let x of [40.5, 59.5]) box(p, white, x, 45, 163, 1, 87, 16);
  for (let y of [41, 84]) {
    box(p, white, 7, y, 196, 14, 1.3, 78);
    rod(p, chrome(), [10, y - 3, 155], [10, y - 3, 235], 0.61);
  }
  box(p, white, 27, 81, 229, 28, 1.4, 14);
  rod(p, chrome(), [15, 77, 226], [40, 77, 226], 0.66);
  const palette = [
    "#ded6c6",
    "#595758",
    "#363e4a",
    "#b07357",
    "#dbb39b",
    "#dddbd4",
    "#48493d",
    "#677377",
  ];
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 18; i++) {
      let y = 41 + 43 * j,
        z = 157 + i * 3.65,
        ht = 22 + r() * 7,
        c = palette[Math.floor(r() * 8)];
      garment(content, 10, y - 3, z, ht, c, i, 0);
    }
  for (let i = 0; i < 7; i++)
    garment(
      content,
      18 + i * 3.25,
      77,
      226,
      26 + r() * 8,
      palette[(i + 1) % 8],
      i,
      90,
    );
  for (let j of [0, 1, 2])
    box(
      content,
      mat("#c2ad91", "weave"),
      7.7,
      89,
      164 + j * 24,
      14,
      9,
      19,
      0.7,
      1,
    );
  for (let j of [0, 1, 2, 3])
    box(content, cloth(palette[5 - j]), 50, 8 + j * 14, 163, 15, 7, 13, 0.8);
  box(content, white, 49.8, 89.94, 161, 13, 4.39, 11, 0.52);
  box(content, "#dcb79b", 49.8, 94.54, 161, 13, 4.65, 11, 0.52);
  let shelf = group(content, 49.8, 60.71, 161, 180);
  box(shelf, wood("#997955"), 0, 4, -3.5, 10, 8, 0.54, 0.15);
  box(shelf, mat("#fff", "print"), 0, 4, -3.17, 9.22, 7.33, 0.22);
  for (let x of [-4.48, 4.48]) {
    cyl(shelf, x < 0 ? "#9f5644" : "#e0a998", x, 2.3, 2, 1.64, 4.59);
    cyl(shelf, brass, x, 4.67, 2, 1.7, 0.27);
  }
  box(content, white, 51, 51, 160, 5.1, 8, 5, 0.7);
  box(content, "#7499b1", 51, 54, 158, 5.27, 1.7, 5.55, 0.7);
  rod(doorTrim, black, [23, 94, 134], [62, 94, 134], 0.84);
  for (let x of [30, 55]) {
    rod(doorTrim, black, [x, 94, 134], [x, 94, 128], 0.79);
    tube(
      doorTrim,
      black,
      [
        [x - 2, 94, 134],
        [x - 2, 95, 129],
        [x, 95.5, 127],
        [x + 2, 95, 129],
        [x + 2, 94, 134],
      ],
      0.48,
    );
  }
  for (let x of [26, 58])
    rod(doorTrim, "#17181b", [x - 3, 94, 134], [x + 3, 94, 134], 0.98);
  box(doorTrim, white, 15, 83, 135, 5, 6, 1.45, 0.7);
  for (let x of [17, 65]) {
    box(doorTrim, white, x, 46, 135.65, 4, 5, 0.55, 0.22);
    box(doorTrim, "#efede9", x, 46, 135.24, 1.65, 3, 0.54, 0.2);
  }
}
function fan(p, x, z) {
  cyl(p, white, x, 116, z, 3.4, 3, 4);
  cyl(p, white, x, 110, z, 0.78, 13);
  cyl(p, white, x, 102, z, 5.4, 6);
  ball(p, "#f1eae1", x, 99, z, 10, 6, 10, 24);
  for (let j = 0; j < 3; j++) {
    const q = group(p, x, 103, z, 120 * j + 22);
    box(q, white, 15, 0, 0, 22, 0.64, 5.35, 0.3).rotation.x = 0.11;
  }
  for (let a of [-1, 1]) {
    rod(p, chrome(), [x + a * 4, 102, z], [x + a * 5, 89, z + 1], 0.062);
    ball(p, white, x + a * 5, 89, z + 1, 0.55, 1.4, 0.55, 8);
  }
}
function door(p, x, z, w, ay = 0, side = 1) {
  let q = group(p, x, 0, z, ay);
  box(q, "#e0dcd5", side * w * 0.5, 47, z * 0, w, 94, 1.65, 0.16, 1);
  for (let t of [-1, 1]) {
    box(q, white, side * w * 0.5, 47, t * 0.86, w - 6.1, 84, 0.18);
    for (let s of [1, w - 1])
      box(q, white, side * s, 47, t * 0.87, 2.6, 94, 0.24);
    for (let h of [2, 92])
      box(q, white, side * w * 0.5, h, t * 0.87, w, 4, 0.24);
    const dx = (w - 3) * side;
    rod(q, chrome(), [dx, 38, 0], [dx, 38, t * 3.2], 0.82);
    rod(q, chrome(), [dx, 38, t * 3.2], [dx - side * 4.6, 38, t * 3.2], 0.53);
  }
}
function windowUnit(p, x0, x1, isDoor = false, isBed = false) {
  let w = x1 - x0,
    x = (x0 + x1) / 2,
    y0 = isDoor ? 0 : isBed ? 19 : 6,
    h = 94 - y0;
  const c = isDoor ? "#393938" : white;
  for (let t of [-1, 1])
    box(p, c, x + t * (w / 2 - 0.6), y0 + h / 2, -1, 1.2, h, 4);
  for (let y of [y0 + 0.65, 93.35]) box(p, c, x, y, -1, w, 1.3, 4);
  box(p, glass(), x, y0 + h / 2, -2, w - 2, h, 0.21);
  box(p, white, x, 92, 0.85, w + 1.2, 3.5, 2);
  if (isDoor) {
    for (let t of [-1, 1])
      box(p, white, x + t * (w / 2 - 2), 47, -1, 1.8, 92, 2);
    box(p, white, x, 4, -1, w - 2, 8, 2);
    box(p, "#424245", x, 47, 1, 0.5, 92, 0.3);
    box(p, white, x, 55, -1, w - 3, 1.3, 1.2);
    rod(p, chrome(), [x1 - 2, 37, 2], [x1 - 7, 37, 2], 0.53);
  } else {
    box(p, white, x, y0, 0, w + 1.5, 1.3, 5);
    for (let s of [-1, 1])
      rod(
        p,
        "#dfdad4",
        [x + s * w * 0.31, 91, 0],
        [x + s * w * 0.31, y0 + 5, 0],
        0.045,
      );
  }
  for (let y = 90; y > (isDoor ? 56 : y0 + 5); y -= 2.2) {
    const slat = box(p, "#f5f3ec", x, y, 0.35, w - 2.2, 0.17, 1.85);
    slat.rotation.x = -0.32;
    slat.castShadow = false;
  }
}
function details(p) {
  const steel = metal(),
    r = random(27);
  // A cluster of small, non-identifying keepsake prints on both fridge doors.
  const face = group(p, 210.42, 0, 196, -90);
  const pieces = [
    [-13, 19, 4, 4],
    [-7, 17, 6, 4],
    [-10, 10, 6, 6],
    [-14, 3, 3, 3],
    [-6, 2, 4, 3],
    [-9, -4, 6, 4],
    [-12, -10, 4, 3],
    [7, 18, 4, 4],
    [12, 13, 8, 6],
    [10, 5, 4, 4],
    [13, 0, 4, 5],
    [8, -5, 4, 3],
    [10, -11, 8, 5],
    [-5, -14, 3, 3],
    [14, -17, 3, 3],
  ];
  const colors = [
    "#9f4239",
    "#daa05d",
    "#3a5464",
    "#b96746",
    "#6e8857",
    "#dbb4a4",
  ];
  pieces.forEach(([x, y, w, h], i) => {
    const q = group(face, x, 47 + y, 0.25 + i * 0.011);
    q.rotation.z = (r() - 0.5) * 0.31;
    if (i % 4 === 0) {
      cyl(
        q,
        colors[i % 6],
        0,
        0,
        0.28,
        Math.min(w * 0.37, 2.1),
        0.63,
        Math.min(w * 0.37, 2.1),
        24,
      ).rotation.x = 1.57;
      ball(q, brass, 0, 0, 0.62, 1, 1, 0.5, 8);
    } else {
      box(q, i % 3 === 0 ? "#f3dbb4" : white, 0, 0, 0.09, w, h, 0.18, 0.07, 1);
      if (i % 3 !== 0) {
        box(
          q,
          i % 5 === 1
            ? mat("#fff", "print")
            : i % 5 === 2
              ? mat("#ffffff", "view")
              : colors[i % 6],
          0,
          0.12,
          0.2,
          w - 0.56,
          h - 0.78,
          0.08,
        );
        if (i % 5 >= 3 || i % 5 === 0) {
          ball(
            q,
            "#fde2a4",
            w * 0.14,
            h * 0.16,
            0.28,
            w * 0.24,
            w * 0.24,
            0.08,
            16,
          );
          for (let j of [-1, 1])
            ball(
              q,
              colors[(i + 3 + j) % 6],
              w * 0.122 * j,
              -h * 0.135,
              0.29 + j * 0.04,
              w * 0.59,
              h * 0.33,
              0.065,
              16,
            );
        }
      } else
        for (let j = -1; j < 2; j++)
          box(q, "#8b8174", 0, j * 0.74, 0.2, w * 0.65, 0.14, 0.1);
      cyl(q, colors[i % 6], 0, h * 0.4, 0.5, 0.53, 0.56, 0.53, 10).rotation.x =
        1.57;
    }
  });
  // Kitchen towel, outlets, dishwasher buttons and vanity organizers.
  let a = group(p, 217, 0, 273, -90);
  box(a, cloth("#3b816d"), -9, 28, 1, 7, 12, 0.72, 0.31);
  box(a, mat("#efe5c3", "weave"), -8.9, 30, 1.6, 6.9, 6, 0.56, 0.21);
  for (let z of [252, 303, 322]) {
    box(p, white, 240.1, 44, z, 0.6, 5.1, 3.4, 0.22);
    for (let h of [43, 45])
      for (let t of [-0.5, 0.5])
        box(p, "#858078", 239.76, h, z + t, 0.2, 0.66, 0.19);
  }
  for (let i = 0; i < 5; i++)
    box(p, "#515254", 216, 33.68, 237 + i * 2.6, 0.22, 0.5, 1);
  // Bath shelf, hanging shower caddy, bath mat accessories, and paper roll.
  let t = group(p, 3, 0, 260, 90);
  for (let x of [-5, 5]) rod(t, chrome(), [x, 48, 1], [x, 72, 1], 0.14);
  for (let h of [48, 56, 64]) {
    box(t, steel, 0, h, 3, 10.2, 0.4, 5.6, 0.17);
    rod(t, steel, [-5, h + 2, 5.6], [5, h + 2, 5.6], 0.11);
    for (let i = 0; i < 3; i++) {
      let hei = 4.85 + (i % 2),
        x = -3.2 + 3.1 * i;
      cyl(
        t,
        [white, "#c18576", "#689383", "#dbbf91"][Math.floor(h / 8 + i) % 4],
        x,
        h + 0.15 + hei / 2,
        3,
        1.27,
        hei,
      );
      cyl(t, white, x, h + 0.5 + hei, 3, 0.63, 0.82);
    }
  }
  ring(p, chrome(), 34, 19, 331, 2.2, 0.36).rotation.y = 1.57;
  cyl(p, white, 36, 18, 331, 2.5, 4.2).rotation.z = 1.57;
  box(p, mat("#c6c5ae", "weave"), 17, 0.22, 304, 16, 0.42, 19, 0.17);
  box(p, "#f7f3ea", 17, 2.55, 304, 13, 4.5, 11, 0.78);
  box(p, "#b7b1aa", 17, 4.88, 304, 12, 0.35, 10, 0.16);
  // Drawstring shower cap on the door and wire loops on the rack.
  box(p, chrome(), 29, 59, 281.57, 1.7, 2.5, 0.5, 0.18);
  tube(
    p,
    "#ad5b45",
    [
      [27, 55, 282.7],
      [29, 59, 282.7],
      [31, 55, 282.7],
    ],
    0.22,
  );
  let cap = pressed(
    p,
    cloth("#c97560"),
    29,
    51.6,
    283.4,
    9.7,
    11.5,
    3.3,
    0.43,
    0.66,
  );
  cap.rotation.z = -0.09;
  for (let i = 0; i < 4; i++)
    rod(t, steel, [-4 + i * 2.6, 48, 5.6], [-4 + i * 2.6, 66, 5.6], 0.075);
  for (let i = 0; i < 2; i++) {
    const col = i ? "#eee4c8" : "#8e847d";
    tube(
      t,
      col,
      [
        [i * 4 - 3, 48, 4],
        [i * 4 - 3, 44, 5],
        [i * 4 - 2, 48, 4],
      ],
      0.11,
    );
    for (let j = 0; j < 9; j++)
      ball(
        t,
        cloth(col),
        i * 4 - 2.5 + 1.1 * Math.cos(j * 2),
        43 + 1.1 * Math.sin(j * 2),
        4.5 + Math.cos(3 * j),
        2.6,
        2.4,
        2.4,
        8,
      );
  }
  box(p, "#524f4c", 78, 0.71, 294, 10, 1.42, 10, 0.7);
  for (let x of [75.6, 80.4])
    for (let z of [291, 297]) cyl(p, chrome(), x, 1.46, z, 1.25, 0.08);
  cyl(p, "#ae9478", 32, 6, 342, 4, 12, 4.4);
  cyl(p, wood("#b1845a"), 32, 12.23, 342, 4.39, 0.54);
}
export function shell(state) {
  const root = group();
  root.name = "A1";
  let { X, Y, Z, W, L } = bounds(state.dimensions);
  const make = (name) => {
    let q = group(root);
    q.name = name;
    return q;
  };
  const f = state.finishes,
    g = make("Built-ins"),
    floor = make("Floor"),
    fixtures = make("Lighting"),
    ceil = make("Ceiling"),
    high = make("Upper cabinets"),
    access = make("Accessories"),
    clos = make("Wardrobe"),
    ward = make("Clothes"),
    glasswall = make("Exterior glazing"),
    doors = make("Open doors");
  const range = make("Range uppers and vanity mirror"),
    rail = make("Balcony railing");
  const walls = [],
    barriers = [];
  function wall(x1, z1, x2, z2, side = "inner", start = 0, h = 118) {
    const q = make("Walls"),
      lo = make("Wall cut");
    let w = x2 - x1,
      d = z2 - z1,
      x = x1 + w / 2,
      z = z1 + d / 2;
    if (w <= 0 || d <= 0 || Math.min(w, d) > 26)
      throw Error("Invalid wall extent");
    box(q, f.walls, x, start + (h - start) / 2, z, w, h - start, d).castShadow =
      false;
    if (start === 0) {
      box(q, white, x, 2.12, z, w + 0.75, 4.2, d + 0.75).castShadow = false;
      box(lo, "#ddd5c8", x, 3.5, z, w, 7, d).castShadow = false;
      box(lo, "#fcfaf4", x, 7.15, z, w, 0.45, d).castShadow = false;
      barriers.push([X(x1), Z(z1), X(x2), Z(z2)]);
    }
    walls.push({ q, lo, side, x, z, w, d });
  }
  const post = (x1, x2, z1, z2) => wall(x1, z1, x2, z2);
  wall(-5, -5, 0, 353, "left");
  wall(241, -5, 246, 353, "right");
  wall(0, 348, 154, 353, "front");
  wall(154, 348, 241, 353, "front");
  wall(91, 338, 154, 348, "front");
  const front = make("Entry door");
  door(front, 96, 337, 36, 0);
  box(front, "#332f2d", 128, 44, 335.8, 2.7, 6, 0.4);
  ball(front, chrome(), 114, 53, 335.7, 1, 1, 1, 8);
  for (let x of [95, 133]) box(front, white, x, 47.5, 336, 2, 95, 1);
  box(front, white, 114, 95, 336, 40, 2, 1);
  for (let [x1, x2] of [
    [0, 5],
    [35, 41],
    [71, 121],
    [151, 160],
    [199, 203],
    [235, 241],
  ])
    wall(x1, -5, x2, 0, "back");
  for (let [x1, x2, sill] of [
    [5, 35, 19],
    [41, 71, 19],
    [121, 151, 6],
    [160, 199, 0],
    [203, 235, 6],
  ]) {
    if (sill > 0) wall(x1, -5, x2, 0, "back", 0, sill);
    wall(x1, -5, x2, 0, "back", 94);
    windowUnit(glasswall, x1, x2, !sill, sill === 19);
  }
  wall(86, 0, 111, 9, "back");
  wall(111, 0, 117, 142, "divider");
  post(0, 24, 136, 142);
  post(60, 71, 136, 142);
  post(105, 111, 136, 142);
  wall(24, 136, 60, 142, "header", 94);
  wall(71, 136, 105, 142, "header", 94);
  wall(62, 142, 69, 189);
  wall(62, 186, 94, 191);
  wall(41, 191, 46, 237);
  wall(0, 236, 94, 241);
  wall(87, 186, 93, 193);
  wall(87, 227, 93, 241);
  wall(87, 241, 93, 247);
  wall(87, 280, 93, 286);
  wall(87, 193, 93, 227, "header", 94);
  wall(87, 247, 93, 280, "header", 94);
  wall(87, 286, 93, 321, "header", 94);
  wall(87, 321, 93, 348);
  wall(48, 241, 53, 282);
  wall(48, 281, 90, 286);
  wall(211, 173, 241, 178);
  wall(151, 315, 155, 348);
  door(doors, 104, 135, 33, 91, -1); // set into the bedroom from the hall
  doors.children.at(-1).rotation.y = -Math.PI / 2;
  door(doors, 25, 141, 17, -88);
  door(doors, 59, 141, 17, 88, -1);
  door(doors, 87, 287, 33, 181);
  for (let [z1, z2] of [
    [193, 227],
    [247, 280],
  ]) {
    door(doors, 92.9, z1, z2 - z1, -90);
    for (let z of [z1, z2]) box(doors, white, 93, 47, z, 2.1, 94, 1.7);
    box(doors, white, 93.5, 95, (z1 + z2) / 2, 1.8, 2, z2 - z1 + 3);
  }
  for (let x of [23, 61, 70, 106]) box(doors, white, x, 47, 135, 2, 94, 2);
  for (let [x, w] of [
    [42, 38],
    [88, 36],
  ])
    box(doors, white, x, 95, 135, w, 2, 2);
  for (let z of [285, 322]) box(doors, white, 93, 47, z, 2, 94, 2);
  box(doors, white, 93, 95, 303, 2, 2, 39);
  for (let j = 0; j < 12; j++)
    box(doors, "#aaa6a1", 93.2, 99 + j * 0.94, 261, 0.6, 0.51, 27);
  box(doors, white, 117.7, 45, 125, 1.6, 5, 5, 0.23);
  box(doors, "#87817b", 118.6, 45, 125, 0.3, 2.4, 3);
  for (let z of [115, 109]) box(doors, white, 117.2, 44, z, 0.75, 4.8, 3, 0.18);
  // W/D and mechanical cabinet behind the pair of service doors
  for (let y of [21, 61]) {
    box(g, "#f2f0ea", 66, y, 209, 29, 39, 30, 1.1);
    cyl(g, "#50545b", 81, y - 2, 209, 11, 1.4).rotation.z = 1.57;
    ring(g, chrome(), 81.9, y - 2, 209, 10.2, 0.83).rotation.y = 1.57;
    box(g, black, 81.2, y + 13, 211, 1, 4, 17);
  }
  cyl(g, "#c6c3bd", 70, 33, 262, 12, 66);
  for (let s of [7, 59]) ring(g, "#8d8c88", 70, s, 262, 12, 0.4, true);
  box(floor, "#c3b8a7", 120.5, -4.7, 174, 251, 6.5, 358, 0.48, 1);
  box(floor, mat(f.floor, "floor"), 120.5, -0.85, 174, 241, 1.65, 348);
  const carpet = mat(f.carpet, "carpet");
  box(floor, carpet, 55.5, 0.02, 68, 111, 0.18, 136);
  box(floor, carpet, 31, 0.02, 164, 62, 0.17, 56);
  box(floor, carpet, 20.5, 0.02, 214, 41, 0.17, 44);
  box(floor, "#cac6be", 179, -3, -28, 134, 5.8, 48, 0.5);
  for (let j = 0; j <= 10; j++) {
    let y = 3 + j * 3.9;
    for (let x of [114, 244])
      rod(rail, black, [x, y, -51], [x, y, -5], j === 10 ? 0.84 : 0.23);
    rod(rail, black, [114, y, -51], [244, y, -51], j === 10 ? 0.94 : 0.24);
  }
  for (let x of [114, 157.5, 201, 244])
    box(rail, black, x, 21, -51, 1.45, 42, 1.45);
  box(ceil, "#fffaf3", 120.5, 119, 174, 251, 2, 358);
  for (let [x, z] of [
    [111, 214],
    [195, 211],
    [110, 310],
    [190, 315],
    [40, 310],
    [29, 195],
  ]) {
    cyl(ceil, lightMat(), x, 117.7, z, 3.35, 0.65);
    ring(ceil, white, x, 117.39, z, 3.54, 0.36, true);
  }
  for (let [x, z] of [
    [71, 29],
    [192, 23],
    [151, 291],
    [55, 291],
  ]) {
    box(ceil, white, x, 117.72, z, 15, 0.4, 12);
    for (let j = 0; j < 10; j++)
      box(ceil, "#a7a6a3", x, 117.45, z - 4.5 + j, 13, 0.16, 0.54);
  }
  fan(ceil, 55, 70);
  fan(ceil, 180, 66);
  kitchen(g, high, range, fixtures, access, f);
  bathroom(g, range, f);
  closet(clos, ward, doors);
  details(access);
  for (let a of root.children) pack(a, (x, y, z) => [X(x), Y(y), Z(z)]);
  for (const group of [glasswall, rail, doors, fixtures])
    for (let m of group.children) m.castShadow = false;
  const env = make("Distant skyline");
  const sky = new T.MeshBasicMaterial({
    map: image("view"),
    side: T.DoubleSide,
  });
  put(env, new T.PlaneGeometry(1560, 640), sky, W / 2, 32, -224);
  for (let s of [-1, 1])
    put(
      env,
      new T.PlaneGeometry(680, 640),
      sky,
      W / 2 + s * 680,
      32,
      25,
    ).rotation.y = s * 1.57;
  let shadows = make("Ambient shading");
  for (let { x, z, w, d } of walls.filter((t) => t.lo.children.length)) {
    shade(
      shadows,
      X(x),
      0.16,
      Z(z),
      Math.max(w + 6, 14),
      Math.max(d + 6, 14),
      0.16,
      19,
    );
  }
  for (let [x, z, w, d] of [
    [150, 244, 32, 69],
    [225, 264, 36, 177],
    [186, 335, 66, 23],
    [66, 338, 47, 20],
    [18, 335, 17, 25],
    [50, 166, 21, 19],
    [9, 198, 21, 81],
  ])
    shade(shadows, X(x), 0.19, Z(z), w, d, 0.35, 20);
  const update = (mode, angle, level, opts, room = "all") => {
    let walk = mode === "walk",
      plan = mode === "plan",
      full = walk || (!plan && level === "full"),
      low = plan || (!walk && level === "low");
    let left = Math.sin(angle) < -0.22,
      right = Math.sin(angle) > 0.22,
      back = Math.cos(angle) < -0.22,
      close = room !== "all";
    let sides = {
      left: !left,
      right: !right,
      back: !back,
      front: Math.cos(angle) < 0.1,
      inner: false,
      divider:
        close &&
        ((["living", "media", "desk"].includes(room) && right) ||
          (room === "bedroom" && left)),
    };
    for (let { q, lo, side } of walls) {
      let show = full || (!low && sides[side]);
      q.visible = !!show;
      lo.visible = !show;
      lo.scale.y = low
        ? 1
        : side === "inner"
          ? 3.5
          : side === "divider"
            ? 4.7
            : 1.55;
    }
    env.visible = walk;
    ceil.visible = walk;
    for (const m of ceil.children) m.castShadow = false;
    fixtures.visible = !low && opts.lighting;
    glasswall.visible = full || (!low && !back);
    doors.visible = full;
    front.visible = full || (!low && sides.front);
    high.visible = full || (!low && !right);
    range.visible = full || (!low && sides.front);
    access.visible = opts.details && !plan;
    ward.visible = opts.details;
  };
  barriers.push(
    ...[
      [210, 177, 241, 347],
      [153, 320, 218, 348],
      [134, 210, 166, 279],
      [0, 241, 49, 282],
      [40, 325, 90, 348],
      [0, 157, 17, 236],
      [40, 154, 62, 186],
      [40, 187, 90, 282],
    ].map(([a, b, c, d]) => [X(a), Z(b), X(c), Z(d)]),
  );
  return { root, update, barriers, env, shadows };
}
