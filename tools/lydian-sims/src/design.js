import { rooms, catalog } from "./data.js";
const round = (x) => Math.round(x * 10) / 10;
export function designFile(state, e) {
  return {
    format: "Lydian Studio 1",
    units: "inches",
    instructions:
      "Modify items, dimensions, light and finishes. Return JSON for Open design. Keep each id unique. Position is the center at bottom elevation y, width w, depth d, height h. X runs from the headboard wall toward the sofa, Z runs from windows toward the entry. The balcony has negative Z. Angle is in degrees about Y, 0 faces +Z, 90 faces +X. Parent anchors are for movement only, child coordinates are absolute. All measurements are estimates.",
    roomBoundsXZ: Object.fromEntries(
      Object.entries(rooms).map(([k, o]) => [
        k,
        o.rect.map((t, i) => round(i % 2 ? e.bounds.Z(t) : e.bounds.X(t))),
      ]),
    ),
    fixedFootprintsXZ: e.bounds ? e.barriers().map((b) => b.map(round)) : [],
    catalog: Object.values(catalog).map(({ type, w, d, h, name }) => [
      type,
      name,
      w,
      d,
      h,
    ]),
    patterns: ["linen", "floral", "stripes", "wave", "weave"],
    ...state,
  };
}
