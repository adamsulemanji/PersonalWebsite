import * as T from "three";
export const random =
  (seed = 7) =>
  () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const maps = new Map();
function paint(w, h, fn) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  fn(g, w, h, random(832));
  const m = new T.CanvasTexture(c);
  m.colorSpace = T.SRGBColorSpace;
  m.wrapS = m.wrapT = T.RepeatWrapping;
  m.anisotropy = 4;
  return m;
}
function noise(g, w, h, r, a = 12) {
  const p = g.getImageData(0, 0, w, h);
  for (let i = 0; i < p.data.length; i += 4) {
    const v = (r() - 0.5) * a;
    for (let j = i; j < i + 3; j++) p.data[j] += v;
  }
  g.putImageData(p, 0, 0);
}
function wood(g, w, h, r) {
  const width = w / 14;
  g.fillStyle = "#bda58c";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) {
    let y = -r() * 380;
    while (y < h) {
      const x = i * width,
        len = 272 + Math.floor(r() * 240),
        tone = 212 + r() * 40;
      g.save();
      g.beginPath();
      g.rect(x, y, width - 1, len - 1);
      g.clip();
      const grad = g.createLinearGradient(x, y, x + width, y);
      for (let j = 0; j < 8; j++) {
        const t = Math.round(tone + (r() - 0.5) * 14);
        grad.addColorStop(j / 7, `rgb(${t},${t - (i % 4)},${t - 6})`);
      }
      g.fillStyle = grad;
      g.fillRect(x, y, width, len);
      const kx = x + r() * width,
        ky = y + r() * len;
      for (let j = 0; j < 130; j++) {
        const xp = x + r() * width;
        g.beginPath();
        const a = r() * 3,
          start = y + r() * len * 0.75,
          phase = r() * 6;
        for (let k = 0; k <= len; k += 6) {
          const t = k + start;
          const off =
            2 * Math.sin(t * 0.022 + i) +
            a * Math.sin(t * 0.04 + phase) * 0.34 +
            0.5 * Math.sin(t * 0.13 + phase) +
            Math.sign(xp - kx) *
              Math.exp(
                -Math.pow((t - ky) / 32, 2) - Math.pow((xp - kx) / 16, 2),
              ) *
              7;
          g.lineTo(xp + off, t);
        }
        g.strokeStyle =
          r() > 0.52 ? "rgba(65,36,20,.085)" : "rgba(255,251,243,.42)";
        g.lineWidth = r() * 1.4;
        g.stroke();
      }
      g.restore();
      y += len;
    }
  }
  noise(g, w, h, r, 20);
}
function flower(g, x, y, size, n, fill, edge, inner, rotation = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rotation);
  for (let i = 0; i < n; i++) {
    g.rotate((Math.PI * 2) / n);
    g.fillStyle = fill;
    g.strokeStyle = edge;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(size * 0.43, -size * 0.49, 0, -size);
    g.quadraticCurveTo(-size * 0.43, -size * 0.49, 0, 0);
    g.fill();
    g.stroke();
  }
  g.fillStyle = inner;
  g.beginPath();
  g.arc(0, 0, size * 0.25, 0, 7);
  g.fill();
  g.restore();
}
function floral(g, w, h, r) {
  const a = "#686363",
    b = "#a88978",
    c = "#858588",
    f = "#ebe0d3",
    l = "#f7f2ee";
  g.fillStyle = l;
  g.fillRect(0, 0, w, h);
  [
    [8, b, 2],
    [13, c, 4],
    [22, a, 1],
    [30, b, 4],
    [80, c, 2],
    [87, a, 1],
    [94, b, 4],
    [102, c, 1],
  ].forEach(([o, t, s]) => {
    g.strokeStyle = t;
    g.lineWidth = s;
    g.strokeRect(o, o, w - o * 2, h - o * 2);
  });
  for (let x = 0; x <= w; x += 44)
    for (let y = 0; y <= h; y += 44) {
      if ((x + y) % 88 === 0) flower(g, x, y, 22, 8, b, c, a);
      else flower(g, x, y, 11, 4, c, a, f, 0.78);
    }
  for (let j = 0; j < 2; j++) {
    g.save();
    if (j) {
      g.translate(w, 0);
      g.rotate(Math.PI / 2);
    }
    let W = j ? h : w,
      H = j ? w : h;
    for (let i = 0; i < 2; i++) {
      for (let x = 55; x < W - 35; x += 52) {
        g.fillStyle = f;
        g.fillRect(x - 25, 34, 51, 43);
        flower(g, x, 56, 22, 10, a, b, f);
        flower(g, x, 56, 14, 6, f, a, c);
        flower(g, x + 25, 55, 10, 4, c, a, f);
      }
      g.translate(W, H);
      g.rotate(Math.PI);
    }
    g.restore();
  }
  g.fillStyle = l;
  g.fillRect(103, 103, w - 206, h - 206);
  for (let x = 135; x < w - 110; x += 83)
    for (let y = 136; y < h - 105; y += 83) {
      for (let k = 0; k < 4; k++) {
        g.save();
        g.translate(x, y);
        g.rotate((k * Math.PI) / 2);
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(19, 2, 23, 39, 41, 41);
        g.strokeStyle = c;
        g.lineWidth = 1.6;
        g.stroke();
        flower(g, 22, 22, 11, 5, c, b, a, 1);
        g.restore();
      }
      flower(g, x, y, 25, 9, b, a, c);
      flower(g, x, y, 18, 8, f, c, a);
      flower(g, x + 41, y + 41, 13, 5, a, b, f);
    }
  for (let n = 0; n < 220000; n++) {
    g.fillStyle =
      r() > 0.24 ? "rgba(250,246,235,.46)" : "rgba(125,108,100,.18)";
    g.fillRect(r() * w, r() * h, r() * 7, r() * 3);
  }
  noise(g, w, h, r, 40);
}
function fabric(g, w, h, r) {
  g.fillStyle = "#efeeee";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < w; i += 3) {
    g.fillStyle = "rgba(110,90,50,.1)";
    g.fillRect(i, 0, 1, h);
    g.fillRect(0, i, w, 1);
  }
  noise(g, w, h, r, 47);
}
function scene(g, w, h, r) {
  let b = g.createLinearGradient(0, 0, 0, h);
  b.addColorStop(0, "#79b5e0");
  b.addColorStop(0.46, "#eff7ff");
  b.addColorStop(0.52, "#eedfc7");
  b.addColorStop(1, "#d1b497");
  g.fillStyle = b;
  g.fillRect(0, 0, w, h);
  for (let j = 0; j < 3; j++) {
    g.beginPath();
    g.moveTo(0, h * 0.5);
    for (let i = 0; i < w + 8; i += 7)
      g.lineTo(
        i,
        h *
          (0.452 -
            0.045 * Math.sin(i * 0.014 + j) -
            0.02 * r() -
            0.01 * Math.sin(i * 0.043) +
            j * 0.019),
      );
    g.lineTo(w, h * 0.64);
    g.lineTo(0, h * 0.64);
    g.fillStyle = ["#bbccda", "#b2bfcc", "#a4afbf"][j];
    g.fill();
  }
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 85; i++) {
      const x = r() * w,
        y = h * (0.52 + j * 0.058),
        W = 12 + 80 * r() + j * 6,
        H = 10 + 45 * r() + j * 3 + (r() > 0.956 ? 68 : 0);
      g.fillStyle = ["#cbc3b5", "#cdc6bc", "#9c9c9c", "#e0d3bf", "#bc9c89"][
        i % 5
      ];
      g.fillRect(x, y - H, W, H);
      g.fillStyle = "#eef1ee";
      g.fillRect(x, y - H, W, 4);
      g.fillStyle = "rgba(49,75,89,.45)";
      for (let xx = x + 2; xx < x + W - 3; xx += 8)
        for (let t = y - H + 7; t < y - 4; t += 8) g.fillRect(xx, t, 5, 4);
      g.fillStyle = "rgba(47,44,53,.23)";
      g.fillRect(x, y - H + 4, W * 0.3, H - 4);
    }
  g.fillStyle = "rgba(244,248,252,.33)";
  g.fillRect(0, 0, w, h);
}
export function image(type) {
  if (maps.has(type)) return maps.get(type);
  let m;
  if (type === "oak" || type === "floor") {
    m = paint(1024, 1024, wood);
    if (type === "floor") m.repeat.set(2.8, 3.8);
  } else if (type === "floral") m = paint(768, 1024, floral);
  else if (type === "view") m = paint(2048, 896, scene);
  else if (type === "mirror" || type === "tv" || type === "steel") {
    m = paint(512, 512, (g, w, h, r) => {
      let f = g.createLinearGradient(0, 0, 512, type === "mirror" ? 300 : 75);
      let colors =
        type === "steel"
          ? ["#93989b", "#fbfaf6", "#d1d2d1", "#b8bcc0", "#fff", "#b9bdbe"]
          : type === "tv"
            ? ["#2c3542", "#0c1015", "#17191e", "#2e3338", "#1d2024"]
            : ["#aab7bd", "#f4f3ea", "#bfd2d6", "#dfe2df", "#a8b6b9"];
      colors.forEach((s, i) => f.addColorStop(i / (colors.length - 1), s));
      g.fillStyle = f;
      g.fillRect(0, 0, w, h);
      if (type === "steel") noise(g, w, h, r, 7);
    });
  } else if (type === "tile" || type === "subway") {
    m = paint(512, 512, (g, w, h, r) => {
      g.fillStyle = type === "tile" ? "#eee8dc" : "#c2bfb3";
      g.fillRect(0, 0, w, h);
      if (type === "tile") {
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 13; j++) {
            let x = i * 48,
              y = j * 44 + (i % 2) * 22 - 44;
            for (let k = 0; k < 2; k++) {
              g.beginPath();
              g.moveTo(x, y);
              g.lineTo(x + 47, y + 22);
              g.lineTo(x + k * 47, y + 43 + k * 22);
              g.closePath();
              g.fillStyle = [
                "#eaddce",
                "#d2c7ba",
                "#d5d1cc",
                "#eee8de",
                "#bdbab8",
                "#ccc6c0",
              ][Math.floor(r() * 6)];
              g.fill();
            }
          }
        noise(g, 512, 512, r, 29);
      } else
        for (let j = 0; j < 8; j++)
          for (let i = -1; i < 8; i++) {
            g.fillStyle = "#faf8f3";
            g.fillRect(i * 85.33 + (j % 2) * 42.67, 64 * j, 84, 62.9);
          }
    });
  } else if (type === "print") {
    m = paint(384, 512, (g, w, h, r) => {
      g.fillStyle = "#ebdecb";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#fffbf1";
      g.beginPath();
      g.arc(240, 148, 61, 0, 7);
      g.fill();
      ["#cb864c", "#945332", "#525c48", "#303c36"].forEach((color, j) => {
        g.beginPath();
        g.moveTo(0, h);
        for (let i = 0; i <= w; i += 2)
          g.lineTo(i, 270 + j * 57 + 55 * Math.sin(i * 0.012 + j * 4));
        g.lineTo(w, h);
        g.fillStyle = color;
        g.fill();
      });
      noise(g, w, h, r, 12);
    });
  } else if (type === "stripes" || type === "wave") {
    m = paint(512, 512, (g, w, h, r) => {
      fabric(g, w, h, r);
      g.lineWidth = 8;
      g.strokeStyle = "#c8bfb1";
      for (let x = -30; x < w + 60; x += 27) {
        g.beginPath();
        for (let y = 0; y <= h; y += 2)
          g.lineTo(
            x + (type === "wave" ? 24 * Math.sin(y * 0.015 + x * 0.006) : 0),
            y,
          );
        g.stroke();
      }
    });
  } else if (type === "weave") {
    m = paint(256, 256, (g, w, h, r) => {
      fabric(g, w, h, r);
      for (let i = 0; i < w; i += 9) {
        let a = g.createLinearGradient(i, 0, i + 9, 0);
        a.addColorStop(0, "#b8b1a1");
        a.addColorStop(1, "#fffdf6");
        g.fillStyle = a;
        g.fillRect(i, 0, 9, h);
      }
      noise(g, w, h, r, 33);
    });
  } else {
    m = paint(384, 384, fabric);
    if (type === "carpet") m.repeat.set(5, 6);
  }
  maps.set(type, m);
  return m;
}
export function shadowMap(w, d, blur = 18) {
  const k = "s" + [Math.round((w / d) * 10), blur];
  if (maps.has(k)) return maps.get(k);
  const m = paint(256, 256, (g, W, H) => {
    g.filter = "blur(" + blur + "px)";
    g.fillStyle = "#251505";
    g.fillRect(blur * 2.4, blur * 2.4, W - blur * 4.8, H - blur * 4.8);
  });
  m.wrapS = m.wrapT = T.ClampToEdgeWrapping;
  maps.set(k, m);
  return m;
}
export const patterns = [
  "view",
  "floor",
  "oak",
  "carpet",
  "tile",
  "subway",
  "steel",
  "print",
  "mirror",
  "tv",
  "weave",
  "floral",
  "wave",
  "stripes",
  "linen",
];
export const ready = () =>
  Promise.all(
    patterns.map(async (key) => {
      const picture = new Image();
      picture.src = "maps/" + key + ".webp";
      try {
        await picture.decode();
      } catch {
        return;
      }
      const t = new T.Texture(picture);
      t.colorSpace = T.SRGBColorSpace;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 4;
      if (key === "floor") t.repeat.set(2.8, 3.8);
      if (key === "carpet") t.repeat.set(5, 6);
      t.needsUpdate = true;
      maps.set(key, t);
    }),
  );
