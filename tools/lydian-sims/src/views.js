// Photo order in the three reference sets. Inches from the window wall.
// Each shot has a station, sight line and horizontal lens angle for wide screens.
export const shots = [
  ["Bedroom doors", "bedroom", [93, 61, 15], [62, 49, 133], 83],
  ["Headboard", "bedroom", [104, 65, 48], [4, 28, 59], 104],
  ["Bedroom windows", "bedroom", [86, 61, 133], [55, 49, 8], 76],
  ["Wardrobe shelves", "closet", [41, 61, 139], [30, 46, 187], 83],
  ["Closet entrance", "closet", [48, 58, 82], [43, 49, 138], 79],
  ["Dresser and bed", "bedroom", [95, 65, 106], [12, 32, 84], 107],
  ["From the hall", "bedroom", [89, 62, 149], [57, 47, 24], 82],
  ["Kitchen to lounge", "kitchen", [187, 62, 304], [165, 49, 59], 80],
  ["Island and fridge", "fridge", [172, 63, 292], [215, 48, 149], 83],
  ["Coffee corner", "stove", [159, 60, 285], [181, 45, 338], 88],
  ["Range and sink", "stove", [167, 62, 267], [218, 37, 317], 105],
  ["Sink wall", "fridge", [164, 61, 275], [235, 45, 280], 93],
  ["Looking in", "entry", [117, 62, 324], [172, 47, 167], 89],
  ["Through the bath door", "bath", [23, 61, 299], [104, 45, 314], 88],
  ["Vanity and toilet", "bath", [52, 63, 291], [16, 31, 325], 87],
  ["Glass shower", "bath", [40, 60, 319], [24, 39, 268], 81],
  ["Vanity", "bath", [86, 62, 298], [38, 42, 331], 82],
  ["Bathroom doorway", "bath", [103, 61, 299], [33, 43, 319], 81],
  ["Toward the entry", "kitchen", [156, 62, 153], [147, 48, 332], 86],
  ["Range across island", "kitchen", [159, 60, 176], [165, 48, 336], 72],
  ["Sofa from above", "living", [134, 69, 31], [213, 25, 74], 106],
  ["TV to kitchen", "living", [152, 64, 16], [171, 37, 150], 89],
  ["Media console", "media", [194, 65, 14], [125, 33, 62], 88],
  ["Living room to island", "living", [219, 64, 12], [155, 42, 154], 94],
  ["Balcony windows", "living", [166, 61, 162], [178, 49, 8], 82],
  ["Rug and TV", "media", [183, 60, 137], [161, 36, 39], 103],
  ["Sofa and workspace", "living", [135, 62, 103], [227, 36, 72], 109],
  ["Balcony and sofa", "living", [152, 61, 125], [196, 44, 31], 93],
];
export function setStation(v, b, index) {
  const [, room, [x, y, z], [a, h, c]] = shots[index];
  const dx = b.X(a) - b.X(x),
    dz = b.Z(z) - b.Z(c);
  v.room = room;
  v.shot = index;
  v.zoom = 1;
  v.eye.set(b.X(x), y, b.Z(z));
  v.yaw = Math.atan2(dx, dz);
  v.pitch = Math.atan2(h - y, Math.hypot(dx, dz));
}
