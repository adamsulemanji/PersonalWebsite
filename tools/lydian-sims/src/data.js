import { smallDefs, accessories } from "./accents.js";
// Model coordinates are inches. x increases from headboard to sofa, z from windows to entry.
export const base = {
  bed: 111,
  living: 124,
  depth: 136,
  ceiling: 118,
  patio: 52,
};
export const plan = {
  bed: 125,
  living: 141,
  depth: 174,
  ceiling: 118,
  patio: 52,
};
export function bounds(d) {
  const dx = d.bed - 111,
    dz = d.depth - 136,
    W = d.bed + 6 + d.living,
    L = 348 + dz;
  // Clearances in the two service bays remain fixed. Stretch open spans only.
  const X = (x) =>
    x < 0
      ? x
      : x <= 111
        ? (x * d.bed) / 111
        : x <= 117
          ? x + dx
          : x < 208
            ? 117 + dx + ((x - 117) * (d.living - 33)) / 91
            : x + W - 241;
  const Z = (z) =>
    z < 0 ? (z * d.patio) / 52 : z < 136 ? (z * d.depth) / 136 : z + dz;
  const Y = (y) => (y <= 96 ? y : 96 + ((y - 96) * (d.ceiling - 96)) / 22);
  return { X, Y, Z, W, L, dx, dz };
}
export const rooms = {
  all: {
    name: "Whole apartment",
    rect: [0, -52, 241, 348],
    eye: [125, 323, 177, 42],
  },
  living: {
    name: "Living room",
    rect: [117, 0, 241, 173],
    eye: [158, 166, 190, 39],
  },
  bedroom: { name: "Bedroom", rect: [0, 0, 111, 136], eye: [87, 148, 51, 43] },
  kitchen: {
    name: "Kitchen",
    rect: [91, 177, 241, 348],
    eye: [156, 160, 187, 292],
  },
  bath: { name: "Bathroom", rect: [0, 242, 90, 348], eye: [90, 300, 15, 310] },
  closet: {
    name: "Walk-in closet",
    rect: [0, 136, 69, 236],
    eye: [43, 125, 20, 206],
  },
  balcony: {
    name: "Balcony",
    rect: [117, -52, 241, 0],
    eye: [131, -33, 203, -7],
  },
  entry: {
    name: "Entry",
    rect: [90, 235, 241, 348],
    eye: [121, 329, 178, 105],
  },
  desk: {
    name: "Desk",
    rect: [184, 110, 241, 177],
    eye: [186, 138, 236, 145],
    pitch: -0.43,
  },
  media: {
    name: "TV and coffee table",
    rect: [117, 25, 182, 126],
    eye: [180, 107, 120, 66],
    pitch: -0.48,
  },
  stove: {
    name: "Coffee and range",
    rect: [148, 292, 241, 348],
    eye: [178, 283, 185, 341],
    pitch: -0.28,
  },
  fridge: {
    name: "Fridge and sink",
    rect: [180, 177, 241, 308],
    eye: [155, 225, 236, 235],
    pitch: -0.24,
  },
};
export const palette = [
  "#f7f3e9",
  "#dfcdb5",
  "#bc9e7e",
  "#b76b48",
  "#955247",
  "#644134",
  "#402b23",
  "#332f2f",
  "#939469",
  "#74794d",
  "#415449",
  "#56677a",
  "#a7b1ad",
  "#c59e9b",
  "#e6c5ab",
  "#938278",
];
const defs = [
  ["sofa", "Olive sofa", "Seating", 101, 37, 33, "#838354"],
  ["bed", "Queen bed", "Bedroom", 61, 83, 44, "#bc9699"],
  ["rug", "Vintage rug", "Rugs", 72, 108, 0.4, "#e7d6be", "floral"],
  ["ottoman", "Ottoman", "Seating", 30, 25, 17, "#838354"],
  ["console", "Media console", "Storage", 58, 14, 17, "#69402c"],
  ["tv", "Television", "Decor", 51, 9, 31, "#1b1c21"],
  ["coffee", "Coffee table", "Tables", 40, 20, 16, "#7a4931"],
  ["seat", "Floor chair", "Seating", 20, 30, 23, "#647085"],
  ["desk", "Standing desk", "Tables", 44, 22, 30, "#79472c"],
  ["screen", "Monitor", "Decor", 24, 8, 18, "#d7d6ce"],
  ["laptop", "Laptop", "Decor", 14, 11, 10, "#999fa4"],
  ["office", "Office chair", "Seating", 26, 27, 46, "#d6cbc0"],
  ["arch", "Arched mirror", "Decor", 25, 4, 69, "#a77c44"],
  ["basket", "Woven basket", "Storage", 16, 16, 16, "#c79566"],
  ["plant", "Potted plant", "Decor", 16, 16, 20, "#688349"],
  ["lamp", "Floor lamp", "Lighting", 11, 11, 65, "#c6965d"],
  ["stool", "Counter stool", "Seating", 19, 18, 34, "#a25332"],
  ["flowers", "Flower vase", "Decor", 16, 16, 20, "#a63639"],
  ["bin", "Steel bin", "Storage", 16, 12, 25, "#b9b8b3"],
  ["smallrug", "Woven rug", "Rugs", 60, 84, 0.5, "#e6d8bf", "linen"],
  ["chest", "Fluted dresser", "Storage", 31, 17, 44, "#b88863"],
  ["night", "Nightstand", "Bedroom", 17, 14, 23, "#c9955c"],
  ["arm", "Accent chair", "Seating", 21, 23, 30, "#25272a"],
  ["mirror", "Full-length mirror", "Bedroom", 16, 2, 57, "#27282b"],
  ["rack", "Shoe rack", "Storage", 19, 12, 36, "#7b4e38"],
  ["case", "Suitcase", "Storage", 10, 16, 25, "#494341"],
  ["hamper", "Laundry hamper", "Storage", 14, 14, 17, "#b58a5a"],
  ["vacuum", "Stick vacuum", "Decor", 10, 9, 45, "#dad9d1"],
  ["trinket", "Jewelry chest", "Bedroom", 10, 8, 14, "#f7eee0"],
  ["round", "Round table", "Tables", 36, 36, 30, "#af734a"],
  ["lounge", "Lounge chair", "Seating", 31, 31, 32, "#ecdabe"],
  ["books", "Bookcase", "Storage", 32, 12, 72, "#a8774d"],
  ["bench", "Bench", "Seating", 48, 16, 19, "#c3ae86"],
  ["side", "Side table", "Tables", 17, 17, 21, "#865137"],
  ["dining", "Dining chair", "Seating", 18, 21, 32, "#c89867"],
  ["art", "Framed art", "Decor", 30, 1.5, 38, "#be7151"],
  ["tree", "Indoor tree", "Decor", 33, 33, 70, "#58714b"],
  ["tablelamp", "Table lamp", "Lighting", 13, 13, 19, "#a96744"],
  ["pillow", "Throw pillow", "Bedroom", 18, 7, 18, "#cf8264"],
  ["books2", "Stack of books", "Decor", 11, 8, 4, "#bb6549"],
  ["curtain", "Curtains", "Decor", 74, 5, 92, "#e6d6bf"],
  ["roundrug", "Round rug", "Rugs", 72, 72, 0.4, "#b79a6b"],
  ...smallDefs,
  ["custom", "Custom block", "Decor", 30, 20, 28, "#b7aaa1"],
];
export const catalog = Object.fromEntries(
  defs.map(([type, name, category, w, d, h, color, pattern]) => [
    type,
    { type, name, category, w, d, h, color, ...(pattern && { pattern }) },
  ]),
);
export function piece(id, type, x, z, angle = 0, y = 0, extra = {}) {
  const { category, ...data } = catalog[type];
  return { id, ...data, x, z, angle, y, ...extra };
}
export function furnished() {
  let items = [];
  const add = (type, ...args) =>
    items.push(piece("item-" + (items.length + 1), type, ...args));
  // Each movable piece has a bottom elevation. Small accessories can ride on furniture.
  add("rug", 175, 78, 0, 0, { w: 72, d: 108 });
  add("sofa", 222, 66, -90, 0.4);
  add("ottoman", 190, 66, -90, 0.4);
  add("console", 124.7, 72, 90);
  add("tv", 124.8, 72, 90, 17, { parent: "item-4" });
  add("coffee", 142.8, 72, 90, 0.4);
  add("seat", 167.5, 75, -90, 0.4);
  add("desk", 229.5, 146, -90);
  add("screen", 235, 139, -90, 30, { parent: "item-8" });
  add("laptop", 224, 156, -76, 30, { parent: "item-8" });
  add("office", 203, 145, 108);
  add("arch", 125, 16, 25);
  add("basket", 126, 34, 0);
  add("plant", 139, 9, 0, 0, { name: "Croton", w: 12, h: 15, d: 12 });
  add("lamp", 234, 7);
  add("stool", 128, 230, 90);
  add("stool", 172, 230, -90);
  add("flowers", 150, 237, 0, 36);
  add("bin", 150, 202);
  add("bed", 42.5, 50, 90);
  add("night", 9, 10, 90);
  add("chest", 9.5, 119, 90);
  add("arm", 12, 92, 90);
  add("case", 21.5, 109, 0, 0, { w: 6, d: 14 });
  add("mirror", 97, 11, 0);
  add("rack", 143, 331, 180);
  add("hamper", 22, 156);
  add("vacuum", 205, 5);
  add("trinket", 7, 126, 90, 44, { parent: "item-22" });
  add("smallrug", 60, 312, 0, 0, {
    name: "Vanity mat",
    w: 37,
    d: 19,
    h: 0.5,
    color: "#dacbb2",
  });
  add("smallrug", 35, 293, 0, 0, {
    name: "Shower mat",
    w: 25,
    d: 16,
    h: 0.5,
    color: "#bc9073",
  });
  add("plant", 127, 23, 0, 0, { name: "Small plant", w: 9, d: 9, h: 8 });
  add("basket", 19, 9, 0, 0, {
    name: "Wastebasket",
    w: 9,
    d: 9,
    h: 12,
    color: "#d6d2c7",
  });
  accessories(add);
  return {
    items,
    dimensions: { ...base },
    finishes: {
      walls: "#faf6ef",
      floor: "#a86640",
      carpet: "#a99b91",
      cabinets: "#796f67",
      counter: "#fff7ed",
      upper: "#fffdf5",
    },
    light: "Daylight",
  };
}
export function rescale(state, dimensions) {
  const a = bounds(state.dimensions),
    b = bounds(dimensions),
    old = state.dimensions;
  const dx = dimensions.bed - old.bed,
    dw = b.W - a.W,
    dz = b.L - a.L;
  for (let o of state.items) {
    const { x, z } = o;
    if (x >= old.bed + 3)
      o.x +=
        x > a.W - 43
          ? dw
          : x < old.bed + 31
            ? dx
            : dx + (x - old.bed - 6) * (dimensions.living / old.living - 1);
    else if (x > old.bed * 0.55) o.x += dx;
    if (z < 0) o.z *= dimensions.patio / old.patio;
    else if (z >= old.depth - 44) o.z += dz;
    else if (z > old.depth * 0.22) o.z += dz * 0.45;
    o.x = Math.round(o.x * 10) / 10;
    o.z = Math.round(o.z * 10) / 10;
  }
  state.dimensions = dimensions;
}
export function feet(n) {
  n = Math.round(n);
  return n < 12
    ? n + "″"
    : Math.floor(n / 12) + "′" + (n % 12 ? " " + (n % 12) + "″" : "");
}
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const rad = Math.PI / 180;
export function extent(o) {
  const u = Math.abs(Math.cos(rad * o.angle)),
    v = Math.abs(Math.sin(rad * o.angle));
  return [(o.w * u + o.d * v) / 2, (o.d * u + o.w * v) / 2];
}
export function surfaces(d) {
  const { X, Z, W, L } = bounds(d);
  return [
    [0, 0, d.bed, d.depth, "Bedroom"],
    [d.bed + 6, 0, W, Z(174), "Living room"],
    [X(93), Z(174), W, L, "Kitchen"],
    [X(69), d.depth, X(117), Z(186), "Hall"],
    [0, d.depth, X(68), Z(236), "Closet"],
    [0, Z(241), X(88), L, "Bath"],
    [X(117), -d.patio, W, 0, "Balcony"],
  ];
}
