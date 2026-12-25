import {
  box,
  ball,
  cyl,
  rod,
  ring,
  tube,
  pressed,
  group,
  mat,
  put,
  cloth,
  wood,
  black,
  white,
  brass,
  metal,
  chrome,
  glass,
  leaves,
} from "./shape.js";
// Small replicas all use local inches, facing +Z, with the bottom at zero.
export const smallDefs = [
  ["espresso", "Espresso machine", "Kitchen", 10, 15, 16, "#dbceb8"],
  ["kettle", "Electric kettle", "Kitchen", 10, 8, 11, "#262528"],
  ["toaster", "Toaster", "Kitchen", 12, 8, 8, "#a99d8e"],
  ["board", "Cutting board", "Kitchen", 17, 10, 0.87, "#ca905b"],
  ["knives", "Knife block", "Kitchen", 5, 6, 13, "#b88456"],
  ["dishrack", "Dish rack", "Kitchen", 15, 12, 10, "#c8cb55"],
  ["fruit", "Two-tier fruit stand", "Kitchen", 10, 10, 16, "#efe5d2"],
  ["oils", "Oil and cooking spray", "Kitchen", 7, 4, 12, "#53501e"],
  ["pan", "Frying pan", "Kitchen", 18, 10, 3, "#b73429"],
  ["pot", "Lidded pot", "Kitchen", 13, 10, 7, "#a9a6a0"],
  ["soap", "Hand soap", "Kitchen", 3, 3, 7, "#608b81"],
  ["towelroll", "Paper towels", "Kitchen", 5, 5, 13, "#f4ede0"],
  ["speaker", "Portable speaker", "Objects", 3.2, 3.2, 7, "#26272c"],
  ["keys", "Key ring", "Objects", 4, 5, 1, "#39353a"],
  ["bottle", "Water bottle", "Objects", 3, 3, 10, "#4a81b4"],
  ["stationery", "Pen cup", "Objects", 4, 4, 7, "#85503d"],
  ["notebook", "Notebook and pen", "Objects", 6, 8, 1, "#754b3e"],
  ["mouse", "Mouse and pad", "Objects", 8, 7, 1.6, "#576253"],
  ["frame", "Small photo frame", "Objects", 5, 2, 6, "#9c734d"],
  ["tea", "Ceramic mug", "Objects", 5, 3.6, 3.8, "#416977"],
  ["bag", "Duffel bag", "Storage", 20, 10, 11, "#302f2e"],
  ["backpack", "Backpack", "Storage", 12, 8, 17, "#906d67"],
  ["blanket", "Knit throw", "Objects", 16, 14, 6, "#f0e4ce"],
  ["bathtray", "Vanity organizer", "Objects", 12, 6, 10, "#cb9782"],
];
export const small = new Set(smallDefs.map((o) => o[0]));
export function accessories(add) {
  add("espresso", 161.5, 335, 180, 36);
  add("kettle", 232.5, 295, -90, 36);
  add("toaster", 234.5, 315, -90, 36);
  add("board", 222.8, 310, -85, 36);
  add("knives", 219.5, 340, 168, 36);
  add("dishrack", 227.7, 245, -90, 36);
  add("fruit", 208.5, 336, 180, 36);
  add("oils", 200.8, 343, 180, 36);
  add("pan", 173.2, 327, 196, 37);
  add("pot", 189.7, 339, 180, 37);
  add("soap", 237, 280, -84, 36);
  add("soap", 237, 286, -94, 36, { color: "#355278", h: 6 });
  add("towelroll", 235.7, 235.6, 0, 36);
  add("speaker", 151, 260, 0, 36);
  add("keys", 154, 269, 30, 36);
  const desk = { parent: "item-8" };
  add("bottle", 236, 154, -90, 30, desk);
  add("stationery", 231, 126.8, -79, 30, desk);
  add("notebook", 223.8, 132, -84, 30, desk);
  add("mouse", 224, 142, -90, 30, desk);
  add("frame", 237, 126.6, -110, 30, desk);
  add("tea", 229.8, 146.6, -88, 30, desk);
  add("bag", 124, 116, 85);
  add("backpack", 211, 121, -60);
  add("blanket", 203, 145, 107, 21.4, { parent: "item-11" });
  add("bathtray", 80, 343, 180, 35.37);
  add("soap", 68.5, 343, 180, 35.37);
}
export function little(p, type, c) {
  const steel = metal(),
    ink = "#2d2c2a",
    cr = chrome(),
    dusk = "#585049";
  const disc = (col, x, y, z, r, h = 0.29) => {
    let obj = cyl(p, col, x, y, z, r, h, r, 24);
    obj.rotation.x = Math.PI / 2;
    return obj;
  };
  const knob = (x, y, z, r) => {
    disc(ink, x, y, z, r);
    disc(cr, x, y, z + 0.13, r * 0.76);
  };
  switch (type) {
    case "espresso": {
      // Cream body, grinder hopper, gauge, portafilter, cup and perforated drip tray.
      box(p, c, 0, 0.6, 0, 9.3, 1.2, 14.1, 0.54);
      box(p, steel, 0, 1.27, 3.43, 8.5, 0.25, 6.8, 0.12);
      for (let x = -3.5; x < 4; x += 0.9)
        box(p, dusk, x, 1.41, 3.6, 0.23, 0.04, 5);
      box(p, c, 0, 6, -3.55, 9.35, 10.9, 7.12, 1.25);
      box(p, steel, 0, 5.54, 0.04, 8.2, 8, 0.25);
      box(p, c, 0, 10.71, -0.87, 9.8, 4.8, 11.3, 1.2);
      box(p, steel, 0, 13.05, -0.88, 8.6, 0.32, 9.98, 0.15);
      cyl(p, "#473c30", 0, 14.53, -2, 3.05, 2.57, 3.7, 32);
      cyl(p, ink, 0, 15.9, -2, 3.83, 0.4, 3.75, 32);
      disc(cr, 0, 10.64, 4.9, 1.69);
      disc("#fffaf1", 0, 10.64, 5.07, 1.43);
      for (let j = -5; j <= 5; j++) {
        let t = j * 0.38;
        disc(
          dusk,
          Math.sin(t) * 1.15,
          10.64 + Math.cos(t) * 1.15,
          5.26,
          0.071,
          0.05,
        );
      }
      rod(p, ink, [0, 10.64, 5.27], [0.74, 11.23, 5.27], 0.07);
      for (let x of [-3.32, -2.24, 2.24, 3.32]) knob(x, 10.7, 4.86, 0.41);
      cyl(p, cr, 0, 8.07, 2.97, 1.95, 1, 2.07);
      cyl(p, ink, 0, 7.36, 2.97, 1.63, 0.55);
      rod(p, ink, [0.72, 7.44, 3.1], [4.66, 7.29, 6.7], 0.48);
      cyl(p, cr, 0, 6.86, 2.97, 0.43, 0.6);
      tube(
        p,
        cr,
        [
          [-3.4, 8, 2],
          [-3.7, 6.9, 2.2],
          [-3.7, 3.6, 4],
        ],
        0.19,
      );
      cyl(p, white, 0, 2.94, 3.25, 1.36, 3.1, 1.73);
      cyl(p, "#ad713d", 0, 4.5, 3.25, 1.52, 0.07);
      ring(p, white, 1.58, 3.24, 3.25, 0.92, 0.23);
      break;
    }
    case "kettle":
      cyl(p, ink, -0.5, 0.52, 0, 3.88, 1.04);
      cyl(p, c, -0.5, 5.52, 0, 3.46, 9.42, 2.82, 32);
      tube(
        p,
        c,
        [
          [2.1, 9, 0],
          [4.5, 8, 0],
          [4.52, 4.2, 0],
          [2.7, 3, 0],
        ],
        0.62,
      );
      tube(
        p,
        c,
        [
          [-2.8, 7.2, 0],
          [-4, 8.75, 0],
          [-4.5, 9.6, 0],
        ],
        0.79,
      );
      cyl(p, cr, -0.5, 10.18, 0, 2.96, 0.52);
      cyl(p, ink, -0.5, 10.62, 0, 2.76, 0.39);
      break;
    case "toaster":
      box(p, c, 0, 4, 0, 11.8, 7.9, 7.96, 1.2);
      box(p, steel, 0, 4, 0.24, 11.85, 7.15, 7.86, 1.2);
      for (let s of [-1, 1])
        box(p, ink, 0, 7.97, 1.42 * s, 9, 0.06, 1.26, 0.03);
      box(p, ink, 4.32, 4, 4.22, 0.28, 4, 0.07);
      knob(4.32, 4.66, 4.3, 0.51);
      break;
    case "knives":
      box(p, wood(c), 0, 3.85, 0, 5, 7.7, 5.96, 0.3);
      for (let i = 0; i < 4; i++)
        rod(
          p,
          ink,
          [-1.8 + i * 1.16, 7, 0],
          [-1.8 + i * 1.16, 11.4 + i * 0.44, -2],
          0.5,
        );
      break;
    case "board":
      box(p, wood(c), 0, 0.44, 0, 17, 0.88, 10, 0.4);
      for (let i = 0; i < 4; i++)
        box(
          p,
          wood(i % 2 ? "#d9ac79" : c),
          i * 4.18 - 6.25,
          0.89,
          0,
          4.15,
          0.08,
          9.5,
        );
      break;
    case "dishrack":
      for (let x of [-7, 7])
        for (let z of [-5.5, 5.5]) rod(p, black, [x, 0, z], [x, 4, z], 0.16);
      for (let y of [0.37, 2.5, 4])
        for (let s of [-1, 1]) {
          rod(p, black, [7 * s, y, -5.5], [7 * s, y, 5.5], 0.13);
          rod(p, black, [-7, y, 5.5 * s], [7, y, 5.5 * s], 0.13);
        }
      for (let i = 0; i < 5; i++) {
        const q = group(p, -5 + i * 2.49, 5.1, 0, 12);
        q.rotation.z = 1.34;
        const col = [c, "#faf3e2", "#d8c877", "#abbb50", "#f6ecdd"][i];
        cyl(q, col, 0, 0, 0, 3.5, 0.65, 4.54, 32);
        ring(q, col, 0, 0.36, 0, 4.42, 0.17, true);
      }
      break;
    case "fruit":
      cyl(p, wood("#a87c54"), 0, 0.56, 0, 3, 1.1);
      rod(p, brass, [0, 0, 0], [0, 15.8, 0], 0.29);
      for (let i = 0; i < 2; i++) {
        cyl(p, c, 0, 3 + i * 7, 0, 4.1, 1.63, 5);
        for (let j = 0; j < 5; j++) {
          let t = j * 1.257,
            x = 2.97 * Math.sin(t),
            z = 2.97 * Math.cos(t),
            y = 5 + i * 7;
          ball(
            p,
            ["#d77e3f", "#829354", "#9a4236", "#d0a451", "#739755"][
              (i * 3 + j) % 5
            ],
            x,
            y,
            z,
            3,
            3.38,
            3,
          );
          rod(p, dusk, [x, y + 1, z], [x + 0.22, y + 2, z], 0.09);
        }
      }
      break;
    case "oils":
      cyl(p, c, 1.6, 4.5, 0, 1.44, 9);
      cyl(p, c, 1.6, 9.07, 0, 1.44, 1.35, 0.68);
      cyl(p, c, 1.6, 10.5, 0, 0.7, 2.1);
      cyl(p, brass, 1.6, 11.65, 0, 0.79, 0.91);
      cyl(p, white, -1.6, 4.56, 0, 1.35, 9.11);
      cyl(p, "#88a348", -1.6, 3.17, 0, 1.36, 3.7);
      cyl(p, white, -1.6, 9.6, 0, 1.35, 1, 0.6);
      break;
    case "pan":
      cyl(p, ink, -3, 1.35, 0, 4, 2.7, 5.2, 36);
      cyl(p, "#1c1d1f", -3, 2.73, 0, 4.87, 0.07, 4.89, 36);
      rod(p, c, [1, 2, 0], [9, 2.6, 0], 0.72);
      break;
    case "pot":
      cyl(p, steel, 0, 2.58, 0, 4.92, 5.1, 5.16, 36);
      cyl(p, c, 0, 5.34, 0, 5.31, 0.55);
      cyl(p, ink, 0, 6.11, 0, 1.1, 1.22, 1.39);
      for (let a of [-1, 1]) box(p, ink, a * 5.5, 4, 0, 2.5, 0.7, 3.5, 0.33);
      break;
    case "soap":
      cyl(p, c, 0, 2.56, 0, 1.38, 5.09, 1.43);
      cyl(p, c, 0, 5.3, 0, 1.43, 0.54, 0.81);
      cyl(p, cr, 0, 6, 0, 0.65, 0.88);
      rod(p, cr, [0, 6.56, 0], [0.59, 6.6, 1.48], 0.18);
      break;
    case "towelroll":
      cyl(p, wood("#a88661"), 0, 0.28, 0, 2.64, 0.51);
      cyl(p, c, 0, 6.14, 0, 2.48, 11.3);
      cyl(p, wood("#ae7953"), 0, 12.29, 0, 0.47, 1.35);
      break;
    case "speaker":
      cyl(p, cloth(c), 0, 3.5, 0, 1.57, 7);
      cyl(p, ink, 0, 6.9, 0, 1.54, 0.34);
      ring(p, "#515255", 0, 7.06, 0, 1.12, 0.1, true);
      tube(
        p,
        c,
        [
          [0.8, 1, 0],
          [2, 0.2, 2],
          [3, 0.15, 1],
          [1, 0.48, 0],
        ],
        0.12,
      );
      break;
    case "keys":
      ring(p, cr, 0, 0.35, -0.96, 0.98, 0.118, true);
      box(p, c, -0.34, 0.4, 0.89, 1.46, 0.7, 2.51, 0.32).rotation.y = -0.41;
      for (let j = 0; j < 3; j++)
        rod(p, cr, [0.24, 0.32, -0.62], [1.73, 0.32, -0.43 + j * 0.75], 0.17);
      break;
    case "bottle":
      cyl(p, mat(c, null, { roughness: 0.27 }), 0, 4.31, 0, 1.47, 8.62);
      cyl(p, c, 0, 8.64, 0, 1.48, 1.13, 0.9);
      cyl(p, white, 0, 9.7, 0, 0.81, 0.73);
      break;
    case "stationery":
      cyl(p, c, 0, 2.1, 0, 1.71, 4.23, 1.94);
      cyl(p, dusk, 0, 4.23, 0, 1.77, 0.08);
      for (let j = 0; j < 7; j++)
        rod(
          p,
          [brass, "#e9d6c1", "#214869", ink][j % 4],
          [0, 1, 0],
          [
            1.61 * Math.cos(j * 2.3),
            6.1 + (j % 3) * 0.53,
            1.45 * Math.sin(j * 2.3),
          ],
          0.15,
        );
      break;
    case "notebook":
      box(p, c, 0, 0.32, 0, 6, 0.63, 8, 0.18);
      box(p, "#f8eddf", 0, 0.38, 0.1, 5.9, 0.36, 8, 0.13);
      rod(p, brass, [0.7, 0.79, -2], [2, 0.79, 2.4], 0.16);
      break;
    case "mouse":
      box(p, cloth(c), 0, 0.11, 0, 8, 0.2, 7, 0.09);
      ball(p, white, 0, 0.75, -0.4, 2.54, 1.6, 4.05);
      box(p, ink, 0, 1.54, -0.85, 0.26, 0.21, 0.69, 0.09);
      break;
    case "tea":
      cyl(p, c, -0.49, 1.85, 0, 1.49, 3.7, 1.71);
      ring(p, c, 1.22, 2.06, 0, 1, 0.27);
      cyl(p, "#965933", -0.49, 3.7, 0, 1.51, 0.055);
      break;
    case "frame":
      box(p, c, 0, 3, 0, 5, 6, 0.45, 0.14).rotation.x = -0.1;
      box(p, mat(white, "print"), 0, 3, 0.26, 4.36, 5.4, 0.11).rotation.x =
        -0.1;
      rod(p, c, [0, 3.77, 0], [0, 0.1, -1.1], 0.19);
      break;
    case "bag":
    case "backpack": {
      let bag = type === "bag",
        w = bag ? 20 : 12,
        h = bag ? 10 : 16,
        d = bag ? 10 : 8;
      box(p, cloth(c), 0, h / 2, 0, w, h, d, 3.4, 3);
      box(p, cloth(c), 0, h / 3, d * 0.48, w * 0.78, h * 0.46, 1.77, 0.86);
      for (let j of [-1, 1]) {
        let x = w * 0.3 * j;
        tube(
          p,
          c,
          [
            [x, 2, d * 0.56],
            [x, h - 1, d * 0.39],
            [x * 0.73, h + 1, 0],
            [x, h - 1, -d * 0.39],
            [x, 2, -d * 0.56],
          ],
          0.47,
        );
      }
      tube(
        p,
        ink,
        [
          [-w * 0.31, h - 0.48, 1],
          [0, h - 0.1, 1],
          [w * 0.31, h - 0.48, 1],
        ],
        0.18,
      );
      break;
    }
    case "blanket":
      for (let i = 0; i < 3; i++)
        pressed(
          p,
          mat(c, "weave"),
          0,
          1 + i * 1.69,
          i * 0.29,
          16 - i * 0.25,
          2.8,
          13,
          0.4,
          1.1,
        ).rotation.y = i * 0.1;
      for (let i = 0; i < 11; i++)
        rod(p, c, [-7 + i * 1.33, 5.09, 6], [-7.1 + i * 1.33, 3.52, 7.7], 0.21);
      break;
    case "bathtray":
      for (let i = 0; i < 2; i++) {
        box(p, c, 0, 0.26 + i * 4.63, -1.6 * i, 12, 0.44, 6 - 3 * i, 0.2);
        for (let j = 0; j < 4; j++) {
          let h = [4, 3.8, 4.4, 2.5][j],
            x = -4.43 + j * 2.98,
            y = i * 4.62 + 0.46,
            z = i ? -1.6 : 1.37;
          cyl(
            p,
            [white, "#ce8580", "#adc2ae", c][(j + i) % 4],
            x,
            y + h / 2,
            z,
            1.2,
            h,
          );
          cyl(p, brass, x, y + h + 0.3, z, 0.74, 0.65);
        }
      }
      for (let a of [-1, 1])
        rod(p, brass, [5.7 * a, 0.1, -2], [5.7 * a, 5, -2], 0.14);
      break;
  }
}
