import { little, small } from "./accents.js";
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
} from "./shape.js";
import { catalog, rad } from "./data.js";
function pillow(p, x, y, z, w, h, c, a = 0) {
  let o = pressed(p, c, x, y, z, w, h, 5.9, 0.43, 0.27);
  o.rotation.order = "YXZ";
  o.rotation.set(-0.31, a * 0.5, a);
}
function welt(parent, c, x, y, z, w, d) {
  const points = [];
  for (let j = 0; j < 4; j++) {
    const sx = [1, -1, -1, 1][j],
      sz = [1, 1, -1, -1][j];
    for (let i = 0; i < 7; i++) {
      const a = ((j + i / 6) * Math.PI) / 2;
      points.push([
        x + sx * (w / 2 - 2.8) + 2.8 * Math.cos(a),
        y,
        z + sz * (d / 2 - 2.8) + 2.8 * Math.sin(a),
      ]);
    }
  }
  tube(parent, c, points, 0.115, true, 72);
}
function sofa(p, c, w = 101) {
  const m = cloth(c);
  legs(p, black, w - 10, 27, 4, 2.4, 0);
  box(p, m, 0, 7, 0, w - 2, 10, 34, 2.6);
  box(p, m, 0, 17, -14, w - 3, 22, 7, 2.8);
  let count = w > 60 ? 3 : 1,
    sw = (w - 12) / count;
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * sw;
    pressed(p, m, x, 14, 3, sw - 0.1, 7.4, 30, 0.4, 0.33);
    welt(p, m, x, 13.87, 3, sw - 0.14, 30.2);
    pressed(p, m, x, 24, -10, sw, 18, 8, 0.4, 0.45).rotation.x = -0.17;
  }
  for (let s of [-1, 1]) {
    box(p, m, s * (w / 2 - 3.8), 12, 0, 6, 18, 33, 2.25);
    pressed(p, m, s * (w / 2 - 4.6), 21, 1, 9.5, 5, 32, 0.42, 0.21).rotation.z =
      0.12 * s;
  }
  if (count === 3) {
    pillow(p, 1, 23, -2, 21, 11, mat("#fff7e5", "floral"), 0.08);
    pillow(p, 24, 24, -2, 14, 14, cloth("#fff8ea"), 0.27);
    let b = pressed(p, cloth("#e8dbc3"), 37, 20, 6, 13, 5, 14, 0.46, 0.2);
    b.rotation.z = 0.25;
    b.rotation.y = 0.27;
  } else pillow(p, 0, 23, -2, 17, 11, cloth("#ebcda9"), 0.14);
}
function bed(p, c) {
  const frame = wood("#c88b50");
  legs(p, frame, 54, 75, 10, 2.4);
  box(p, frame, 0, 8, 0, 60, 5, 82, 1);
  box(p, frame, 0, 24, -40, 61, 40, 2.3, 1.1);
  box(p, cloth("#c5a287"), 0, 28, -38.8, 58, 29, 0.7, 0.32);
  box(p, cloth("#f7ede3"), 0, 15, 1, 59, 11, 79, 3);
  for (let s of [-1, 1]) {
    const a = pressed(
      p,
      cloth("#f8efe4"),
      s * 14,
      24,
      -28,
      27.8,
      8.5,
      18,
      0.45,
      0.45,
    );
    a.rotation.x = 0.16;
    a.rotation.y = s * 0.035;
  }
  // Continuous tailored duvet, with a rounded drape at the foot and sides.
  let geo = new T.PlaneGeometry(1, 1, 84, 98),
    at = geo.attributes.position;
  for (let i = 0; i < at.count; i++) {
    let u = at.getX(i) * 2,
      v = 0.5 - at.getY(i),
      x = u * 40,
      z = -21 + v * 74;
    const curve = (a, edge) =>
      a < edge
        ? a
        : edge +
          3 * Math.sin(Math.min(Math.PI / 2, (a - edge) / 3.6)) +
          0.085 * Math.max(0, a - edge - 5);
    const dx = Math.max(0, Math.abs(x) - 27),
      dz = Math.max(0, z - 38);
    const drop = (q) =>
      q < 5 ? 3.25 * (1 - Math.cos((q * Math.PI) / 10)) : q - 1.75;
    const f =
      Math.sin(z * 0.52 + x * 0.3) * 0.24 +
      Math.sin(x * 0.64 + Math.sin(z * 0.29)) * Math.sin(z * 0.27) * 0.41;
    const h =
      23 -
      drop(Math.max(dx, dz)) -
      0.23 * Math.min(dx, dz) +
      0.92 * Math.sin(v * 2.8) +
      f +
      Math.cos(x * 0.6) * 0.36 +
      1.5 * Math.exp(-v * 12);
    at.setXYZ(
      i,
      Math.sign(x) *
        (curve(Math.abs(x), 27) + Math.sin(z * 1.11 + u) * dx * 0.053),
      h,
      curve(z, 38) + Math.sin(x * 0.52) * dz * 0.041,
    );
  }
  geo.computeVertexNormals();
  put(p, geo, mat(c, "linen", { side: T.DoubleSide }));
  pressed(p, cloth(c), 0, 24.9, -17, 60.6, 3.4, 8, 0.4, 0.7);
}
function chair(p, c) {
  let m = cloth(c);
  cyl(p, chrome(), 0, 10, 0, 1.1, 16);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257,
      x = Math.sin(a) * 11,
      z = Math.cos(a) * 11;
    rod(p, chrome(), [0, 5, 0], [x, 2.5, z], 0.7);
    ball(p, black, x, 1.5, z, 3, 3, 2, 10);
  }
  pressed(p, m, 0, 18, 0, 21, 6, 21, 0.42);
  pressed(p, m, 0, 31, -9.4, 21, 27, 6, 0.42).rotation.x = -0.13;
  pressed(p, m, 0, 40, -8.6, 19, 11, 6, 0.43).rotation.x = -0.14;
  for (let s of [-1, 1]) {
    tube(
      p,
      chrome(),
      [
        [s * 10, 17, -5],
        [s * 12, 18, 6],
        [s * 12, 25, 9],
        [s * 12, 26, -7],
      ],
      0.76,
    );
    box(p, m, s * 11.6, 26.1, 0, 2.5, 2, 17, 0.8);
  }
}
function storage(p, c, w, h, d, n) {
  let m = wood(c);
  legs(p, m, w - 5, d - 5, 6, 1.8, 0.4);
  box(p, m, 0, (h + 4) / 2, 0, w, h - 4, d - 1, 0.45);
  for (let i = 0; i < n; i++) {
    const y = 5 + ((h - 6) * (i + 0.5)) / n;
    const mat1 = mat(c, "weave");
    if (i === n - 1 && n > 1) {
      for (let s of [-1, 1])
        box(
          p,
          mat1,
          s * w * 0.25,
          y,
          d / 2 - 0.3,
          w / 2 - 0.28,
          (h - 6) / n - 0.19,
          1,
          0.1,
        );
    } else if (n === 1) {
      box(p, "#634229", 0, y + 3.5, d / 2 - 0.38, w - 1.2, 7, 0.6);
      box(p, mat1, 0, y - 4, d / 2 - 0.3, w - 0.5, 7, 1, 0.2);
    } else
      box(p, mat1, 0, y, d / 2 - 0.3, w - 0.44, (h - 6) / n - 0.22, 1, 0.14);
    for (let s of n > 1 ? [-1, 1] : [0])
      box(
        p,
        brass,
        s * w * 0.27,
        n > 1 ? y + 2.6 : y - 1.8,
        d / 2 + 0.33,
        4,
        0.4,
        0.65,
        0.12,
        1,
      );
  }
  if (n > 1) {
    for (let j = 0; j < 3; j++) {
      let f = group(p, -3 + j * 5, 44, 0, -4 + j * 12);
      box(f, j % 2 ? brass : black, 0, 3, 0, 4.6, 6, 0.42, 0.15, 1);
      box(f, mat("#f6efea", "print"), 0, 3, 0.23, 4, 5.4, 0.08);
    }
    cyl(p, "#995648", 10, 45, 2, 2, 2, 3);
  } else {
    cyl(p, "#e3d8bc", -4, h + 2.2, 1, 1.6, 4, 1.6);
    box(p, mat("#d2bba5", "print"), 0, h + 2.6, -2, 4, 5, 0.5);
  }
}
function stand(p, c, kind) {
  let desk = kind === "desk",
    tv = kind === "console",
    w = desk ? 44 : tv ? 58 : 40,
    h = desk ? 30 : tv ? 17 : 16,
    d = desk ? 22 : tv ? 14 : 20,
    m = wood(c);
  if (desk) {
    for (let s of [-1, 1]) {
      box(p, black, s * 18, 15, 0, 2, 29, 3, 0.3);
      box(p, black, s * 18, 0.7, 0, 3, 1.2, 20, 0.35);
    }
    box(p, black, 0, 27, 0, 37, 3, 3);
    cyl(p, "#b38c70", 15, 30.5, -5, 3, 1);
    cyl(p, "#c8b592", 15, 34, -5, 0.24, 7);
    ball(p, lightMat(), 15, 38, -5, 6, 5.7, 6);
  } else {
    legs(p, black, w - 6, d - 6, 7, 1.45, 1.3);
    box(p, m, 0, 6.6, 0, w, 1, d, 0.28);
    box(p, "#4a3324", 0, 10, -d / 2 + 0.55, w, 9, 1);
    for (let s of [-1, 1])
      box(p, m, s * (w / 2 - 0.49), 10, 0, 0.96, 9, d, 0.18);
    box(p, m, 0, 11, 5, 1, 8, 9);
    if (tv) {
      for (let s of [-1, 1])
        for (let i = 0; i < 6; i++)
          box(p, m, s * 17, 7.8 + 1.5 * i, 6.8, 21, 1.08, 0.64, 0.09, 1);
    } else {
      box(p, m, -6, 11, 9.45, 26.8, 8.5, 1, 0.19);
      box(p, black, -6, 14.5, 10, 4, 0.6, 0.38, 0.18);
      cyl(p, white, 13, 8, 5, 3, 2.4, 4);
    }
  }
  box(p, m, 0, h - 0.63, 0, w, 1.26, d, 0.35);
}
function tabletop(p, kind) {
  const q = group(p);
  q.name = "Surface details";
  function cup(x, y, z, col) {
    cyl(q, col, x, y + 1.73, z, 1.5, 3.45, 1.75);
    ring(q, col, x + 1.7, y + 1.92, z, 1.07, 0.26);
    ring(q, col, x, y + 3.46, z, 1.64, 0.16, true);
    cyl(q, "#4b3225", x, y + 3.48, z, 1.5, 0.04);
  }
  if (kind === "console") {
    const frame = group(q, -25, 17, 4, 16);
    frame.rotation.x = -0.14;
    box(frame, brass, 0, 3, 0, 4.7, 6, 0.46, 0.14);
    box(frame, white, 0, 3, 0.24, 4.23, 5.54, 0.1);
    box(frame, mat("#fff", "print"), 0, 3, 0.3, 3.59, 4.7, 0.07);
    cup(-9, 17, 4.48, "#427891");
    cyl(q, "#bb7391", -14, 18.75, 4.5, 1.67, 3.5);
    cyl(q, "#f8e7ae", -14, 20.52, 4.5, 1.46, 0.11);
    box(q, wood("#7b5043"), 14, 17.33, 4.65, 8, 0.62, 4, 0.3);
    cyl(q, "#bfb39c", 14, 18.15, 4.65, 1.3, 1.2, 1.8);
    ball(q, "#a07650", 25, 19.4, 4, 3.5, 4.9, 3.5);
    ball(q, "#c59d7c", 25, 22.3, 4, 2.2, 2.3, 2.2);
  } else {
    cyl(q, "#464746", 9, 16.31, -4, 4.45, 0.55);
    ring(q, brass, 9, 16.67, -4, 4.28, 0.16, true);
    cup(8, 16.62, -4, "#7a8575");
    ball(q, "#b68d6e", 11.95, 17.65, -5, 1.8, 2.2, 1.8);
    const looking = group(q, 15.6, 16, -5.46, -31);
    cyl(looking, black, 0, 0.36, 0, 3.1, 0.71, 3.15, 32);
    const disc = group(looking, 0, 3.8, 0);
    disc.rotation.x = -0.27;
    cyl(disc, black, 0, 0, 0, 3.34, 0.5, 3.34, 40).rotation.x = 1.57;
    cyl(
      disc,
      mat("#b3aca6", "mirror"),
      0,
      0,
      0.26,
      3.1,
      0.14,
      3.1,
      40,
    ).rotation.x = 1.57;
    const remote = group(q, -6, 16, 3, 17);
    box(remote, black, 0, 0.38, 0, 1.8, 0.76, 6.5, 0.33);
    for (let z of [-2, -1, 1, 2])
      for (let x of [-0.44, 0.42])
        cyl(remote, "#8a8d91", x, 0.79, z, 0.22, 0.13);
    ring(remote, "#c9ccd1", 0, 0.79, 0, 0.53, 0.09, true);
  }
  pack(q);
}
function bouquet(p, c) {
  const vase = mat("#b0d0cc", null, {
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: T.DoubleSide,
    roughness: 0.2,
  });
  cyl(p, vase, 0, 5, 0, 3.35, 10, 2.22, 32);
  ring(p, chrome(), 0, 10, 0, 2.23, 0.12, true);
  cyl(p, glass(), 0, 2.3, 0, 3.27, 4.52, 2.7, 32);
  for (let j = 0; j < 29; j++) {
    let a = j * 2.4,
      rose = j % 3 === 0,
      r = rose ? 1.9 + (3.25 * (j % 7)) / 6 : 3.4 + (2.9 * (j % 6)) / 5,
      h = rose ? 16.2 + Math.cos(j * 2) * 1.63 : 17.46 + 1.8 * Math.sin(j * 5);
    let x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    rod(
      p,
      "#4d6230",
      [-x * 0.34, 0.32, -z * 0.34],
      [x, h, z],
      rose ? 0.103 : 0.064,
      6,
    );
    if (rose) {
      const head = group(p, x, h, z);
      head.rotation.y = a;
      ball(head, c, 0, 0, 0, 2.97, 2.9, 2.8, 12);
      for (let k = 0; k < 6; k++) {
        let u = k * 1.047,
          v = ball(
            head,
            c,
            Math.sin(u) * 1.1,
            0.18,
            Math.cos(u) * 1.1,
            1.91,
            2.33,
            1,
            10,
          );
        v.rotation.order = "YXZ";
        v.rotation.y = u;
        v.rotation.x = 0.43;
      }
      let leaf = ball(
        p,
        "#536b3d",
        x * 0.85,
        h - 2.3,
        z * 0.87,
        1.4,
        3.7,
        0.25,
        10,
      );
      leaf.rotation.order = "YXZ";
      leaf.rotation.y = 1.57 - a;
      leaf.rotation.x = 1.04;
    } else
      for (let k = 0; k < 6; k++) {
        let u = k * 2.41 + j,
          ox = x + 1.15 * Math.sin(u),
          oz = z + Math.cos(u),
          oy = h + 0.8 * Math.sin(k * 4 + j);
        rod(
          p,
          "#9a9c65",
          [x * 0.94, h - 1.8, z * 0.94],
          [ox, oy, oz],
          0.037,
          5,
        );
        ball(p, white, ox, oy, oz, 0.75, 0.72, 0.69, 8);
      }
  }
}
function make(o) {
  let p = group(),
    c = o.color,
    m = wood(c),
    tx = cloth(c);
  let { w, d, h } = catalog[o.type];
  switch (o.type) {
    case "sofa":
      sofa(p, c);
      break;
    case "lounge":
      sofa(p, c, 31);
      break;
    case "bed":
      bed(p, c);
      break;
    case "office":
      chair(p, c);
      break;
    case "rug":
    case "smallrug":
      box(p, mat(c, o.pattern || "linen"), 0, h / 2, 0, w, h, d, 0.17, 1);
      break;
    case "roundrug":
      cyl(p, tx, 0, h / 2, 0, w / 2, h, w / 2, 50);
      break;
    case "ottoman":
      legs(p, black, 24, 19, 4, 2.3, 0);
      box(p, tx, 0, 7, 0, 29.5, 9, 24.6, 2);
      pressed(p, tx, 0, 13.9, 0, 30, 7, 25, 0.43, 0.16);
      welt(p, tx, 0, 13.55, 0, 30, 25.35);
      break;
    case "seat":
      box(p, tx, 0, 2, 0, 19, 3, 30, 1.5);
      box(p, tx, 0, 12, -13, 19, 21, 3.6, 1.65).rotation.x = -0.11;
      for (let i = -1; i < 2; i++)
        for (let j = 0; j < 3; j++) {
          box(p, tx, i * 6.46, 2.9, j * 8.5 - 6.5, 6.9, 5, 9, 2.05);
          box(p, tx, i * 6.46, j * 6.34 + 7.4, -10 - j * 0.8, 6.9, 7, 4.5, 1.9);
        }
      break;
    case "coffee":
    case "console":
    case "desk":
      stand(p, c, o.type);
      break;
    case "screen":
    case "tv": {
      let tv = o.type === "tv",
        height = tv ? 28.7 : 14;
      box(p, c, 0, h - height / 2, 0, w, height, 1.28, 0.56);
      box(
        p,
        mat("#ffffff", tv ? "tv" : "print"),
        0,
        h - height / 2,
        0.68,
        w - 0.72,
        height - 0.8,
        0.15,
        0.06,
      );
      if (tv) {
        for (let s of [-1, 1])
          for (let t of [-1, 1])
            rod(p, black, [s * 18, 3, 0], [s * 20, 0.17, t * 4.2], 0.38);
      } else {
        box(p, c, 0, 0.4, 0, 10, 0.6, 8, 0.2);
        box(p, c, 0, 4, -2, 2.6, 7, 1.4, 0.38);
      }
      break;
    }
    case "laptop":
      box(p, c, 0, 1, 0, w, 1, d, 0.3);
      box(p, black, 0, 1.52, -0.5, w - 1, 0.1, 5);
      for (let ix = 0; ix < 11; ix++)
        for (let iy = 0; iy < 4; iy++)
          box(
            p,
            "#404048",
            ix * 1.14 - 5.7,
            1.61,
            -2.14 + iy * 1.07,
            0.92,
            0.12,
            0.88,
            0.05,
            1,
          );
      box(p, "#aab0b4", 0, 1.51, 3.5, 4.45, 0.1, 2.4, 0.045, 1);
      box(p, black, 0, 5.5, -5, w, 9, 0.5, 0.25).rotation.x = -0.14;
      box(p, "#677985", 0, 5.5, -4.68, w - 0.6, 8.3, 0.2).rotation.x = -0.14;
      break;
    case "chest":
      storage(p, c, w, h, d, 5);
      break;
    case "night":
      storage(p, c, w, h, d, 1);
      break;
    case "mirror":
    case "arch":
    case "art": {
      let arch = o.type === "arch",
        art = o.type === "art",
        hei = h - (arch ? w / 2 : 0),
        b = group(p);
      b.rotation.x = art ? 0 : -0.046;
      b.position.z = art ? 0 : 1.4;
      box(b, c, 0, hei / 2, 0, w, hei, 1.32, 0.26);
      const inner = mat("#ffffff", art ? "print" : "mirror", {
        roughness: 0.25,
      });
      if (arch) {
        const arc = put(
          b,
          new T.CylinderGeometry(w / 2, w / 2, 1.32, 64),
          c,
          0,
          hei,
          -0.012,
        );
        arc.rotation.x = 1.5707963268;
        const r = w / 2 - 0.8,
          face = new T.Shape();
        face.moveTo(-r, 0.8);
        face.lineTo(r, 0.8);
        face.lineTo(r, hei);
        face.absarc(0, hei, r, 0, Math.PI, false);
        face.lineTo(-r, 0.8);
        const g = new T.ShapeGeometry(face, 36),
          uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++)
          uv.setXY(i, (uv.getX(i) + r) / (2 * r), uv.getY(i) / h);
        put(b, g, inner, 0, 0, 0.694);
      } else box(b, inner, 0, hei / 2, 0.69, w - 1.6, hei - 1.7, 0.12);

      break;
    }
    case "plant":
    case "tree": {
      const big = o.type === "tree";
      cyl(
        p,
        mat("#e8d7c2", "linen"),
        0,
        big ? 8 : 3.25,
        0,
        big ? 7 : 3.7,
        big ? 16 : 6.5,
        big ? 9 : 4.5,
      );
      cyl(p, "#4d3723", 0, big ? 16 : 6.55, 0, big ? 8 : 4, 0.35);
      if (big) {
        rod(p, "#765239", [0, 14, 0], [0, 49, 0], 0.77);
        leaves(p, 0, 35, 0, 34, c, 42);
        leaves(p, 0, 25, 0, 26, c, 30);
      } else leaves(p, 0, 5, 0, 15, c, 24);
      break;
    }
    case "flowers":
      bouquet(p, c);
      break;
    case "lamp":
    case "tablelamp": {
      const big = h > 40;
      cyl(p, c, 0, 0.53, 0, big ? 5 : 3, 1);
      if (big) cyl(p, c, 0, 27, 0, 0.42, 54);
      else ball(p, c, 0, 5, 0, 9, 10, 9);
      cyl(
        p,
        mat("#fff3db", "linen", {
          emissive: "#ffe6b9",
          emissiveIntensity: 0.14,
        }),
        0,
        big ? 56 : 14,
        0,
        big ? 3 : 6.5,
        big ? 18 : 10,
        big ? 3 : 5,
      );
      break;
    }
    case "basket":
    case "hamper":
      cyl(p, mat(c, "weave"), 0, h * 0.5, 0, w * 0.41, h, w * 0.5);
      cyl(p, "#664737", 0, h + 0.03, 0, w * 0.44, 0.12);
      for (let j = 0; j < 8; j++)
        ring(
          p,
          c,
          0,
          1 + (j * (h - 1)) / 7,
          0,
          w * (0.42 + j * 0.011),
          0.46,
          true,
        );
      ball(p, cloth("#a1a9ac"), 0, h, 0.25, w * 0.75, 3, w * 0.66);
      if (o.type === "basket") {
        box(p, white, -3, h + 0.94, -0.3, 3, 2, 3, 0.4);
        for (let i = 0; i < 3; i++)
          ring(
            p,
            white,
            1.8 - i * 0.84,
            h + 1.76,
            0.48 + i * 0.46,
            2 + 0.63 * i,
            0.14,
            true,
          ).rotation.x += i * 0.22;
      }
      break;
    case "bin":
      box(p, metal(), 0, 12, 0, w, 24, d, 4);
      box(p, black, 0, 23, 0, w + 0.1, 1, d + 0.1, 0.5);
      box(p, metal(), 0, 24, 0, w + 0.15, 1.7, d + 0.1, 0.8);
      break;
    case "stool":
      cyl(p, black, 0, 0.55, 0, 8.4, 1, 6);
      cyl(p, black, 0, 13, 0, 1.35, 25);
      ring(p, black, 0, 9, 1.8, 5, 0.53, true);
      pressed(p, tx, 0, 25, 0, w, 4.6, d, 0.5);
      box(p, tx, 0, 29, -7, 18, 10, 4, 1.96).rotation.x = -0.18;
      for (let s of [-1, 1])
        box(p, tx, s * 8, 27, -2, 3, 6, 12, 1.4).rotation.z = -s * 0.15;
      break;
    case "arm":
      legs(p, black, 16, 16, 15, 1.16, 1.32);
      pressed(p, tx, 0, 15, 0, 19, 7, 20, 0.45, 0.24);
      pressed(p, tx, 0, 24, -8, 20.3, 12, 6, 0.47, 0.26).rotation.x = -0.12;
      for (let s of [-1, 1]) {
        pressed(p, tx, s * 8.6, 18, 0.4, 3.8, 10, 19, 0.45, 0.3).rotation.x =
          0.19;
        rod(p, black, [s * 7.6, 13, -8], [s * 8, 24, -8.4], 0.56);
      }
      break;
    case "dining":
      legs(p, black, w * 0.75, d * 0.67, 17, 1.2, 1.35);
      pressed(p, tx, 0, 17, 0, w, 5, d, 0.42);
      pressed(p, tx, 0, 25, -d / 2 + 2, w, 11, 5, 0.46);
      break;
    case "rack":
    case "books":
      for (let s of [-1, 1])
        box(
          p,
          o.type === "rack" ? black : m,
          s * (w / 2 - 0.55),
          h / 2,
          0,
          1.1,
          h,
          d,
        );
      for (let j = 0; j < 5; j++) {
        let y = (j * (h - 2)) / 4 + 1;
        box(p, m, 0, y, 0, w, 1.1, d, 0.22, 1);
        if (j === 4) {
          if (o.type === "rack")
            for (let s of [-1, 1]) {
              ball(
                p,
                cloth("#53382a"),
                s * 2.36 - 3,
                h + 1.5,
                -0.11,
                4.34,
                3.4,
                10,
                14,
              );
              box(
                p,
                cloth("#49342d"),
                s * 2.36 - 3,
                h + 4.3,
                -2.4,
                4.24,
                8.1,
                5.43,
                1.14,
              );
            }
          continue;
        }
        if (o.type === "rack")
          for (let k = 0; k < 4; k++) {
            const s = group(p, -6 + k * 4, 0.65 + y, 0, -8);
            ball(
              s,
              ["#33302c", "#fff8ed", "#a98162", "#d2a983"][
                (j + Math.floor(k / 2)) % 4
              ],
              0,
              1.6,
              0,
              3.6,
              3.2,
              10,
              10,
            );
          }
        else
          for (let k = 0; k < 9; k++) {
            let hh = 7 + ((k * 3 + j) % 5);
            box(
              p,
              ["#6d7350", "#caa484", "#8c5941", "#efd9bd", "#4e4038"][
                (j + k) % 5
              ],
              k * 1.9 - 13,
              y + hh / 2 + 0.6,
              1,
              1.7,
              hh,
              8,
            );
          }
      }
      break;
    case "case":
    case "trinket":
      box(p, tx, 0, h / 2, 0, w, h - 1, d, 1.4);
      if (o.type === "trinket")
        for (let i = 0; i < 5; i++) {
          box(p, c, 0, 2 + i * 2.6, d / 2, w - 0.4, 2.4, 0.6, 0.15, 1);
          ball(p, brass, 0, 2 + i * 2.6, d / 2 + 0.5, 0.65, 0.65, 0.65, 8);
        }
      else box(p, black, 0, h - 0.42, 0, 1.6, 0.92, 6, 0.42);
      break;
    case "vacuum":
      box(p, c, 0, 1.7, 0, 10, 3.4, 8, 1.3);
      rod(p, chrome(), [0, 3, 0], [0, 40, -3], 1);
      cyl(p, c, 0, 38, -2, 3, 8);
      box(p, c, 0, 43, 0, 3, 4, 6, 1);
      break;
    case "round":
    case "side":
      cyl(p, m, 0, h - 1, 0, w / 2, 2, w / 2, 48);
      cyl(p, m, 0, h / 2, 0, w * 0.26, h - 2, w * 0.14, 36);
      break;
    case "bench":
      legs(p, wood("#806044"), w - 5, d - 4, 15, 2.1);
      box(p, tx, 0, 16, 0, w, 6, d, 2.3);
      break;
    case "pillow":
      pressed(p, tx, 0, 9, 0, w, h, d, 0.44, 0.34);
      break;
    case "books2":
      for (let j = 0; j < 3; j++)
        box(
          p,
          [c, white, "#8a7649"][j],
          0,
          0.68 + 1.3 * j,
          0,
          w,
          1.28,
          d,
          0.19,
          1,
        ).rotation.y = 0.09 * j;
      break;
    case "curtain":
      for (let j = 0; j < 31; j++)
        box(p, tx, -36 + j * 2.4, h / 2, Math.cos(j * 3.14), 3, h, 2.8, 1.36);
      rod(p, chrome(), [-37, h, 0], [37, h, 0], 0.6);
      break;
    default:
      if (small.has(o.type)) little(p, o.type, c);
      else box(p, c, 0, h / 2, 0, w, h, d, 0.62);
  }
  return pack(p);
}
export function orient(p, o) {
  const a = catalog[o.type];
  p.position.set(o.x, o.y, o.z);
  p.rotation.y = o.angle * rad;
  p.scale.set(o.w / a.w, o.h / a.h, o.d / a.d);
  p.name = o.name;
  p.userData.id = o.id;
}
export function furniture(o) {
  const p = make(o);
  if (["console", "coffee"].includes(o.type)) tabletop(p, o.type);
  const { w, d, h } = catalog[o.type];
  if (h > 2 && o.type !== "curtain" && o.type !== "art")
    shade(p, 0, 0.09, 0, w, d, 0.33, 18);
  orient(p, o);
  return p;
}
