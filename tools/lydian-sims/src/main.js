import { shots } from "./views.js";
import { small } from "./accents.js";
import { designFile } from "./design.js";
import {
  Box,
  PanelsTopLeft,
  Footprints,
  Undo2,
  Redo2,
  Camera,
  Save,
  ChevronDown,
  House,
  Sun,
  Maximize,
  Minimize,
  MousePointer2,
  Armchair,
  PaintRoller,
  Ruler,
  Layers3,
  CircleHelp,
  Info,
  Plus,
  Minus,
  Scan,
  X,
  Sunset,
  Moon,
  Mouse,
  Hand,
  MousePointerClick,
  Move,
  Check,
  Download,
  Upload,
  FileJson,
  Link,
  Trash2,
  Copy,
  RotateCw,
  RotateCcw,
  TriangleAlert,
  Image,
  Expand,
  Grid2X2,
  BookOpen,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Shapes,
  Paintbrush,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  FolderOpen,
  BedDouble,
  Bath,
  Shirt,
  CookingPot,
  Fence,
  DoorOpen,
  Sofa,
  Clipboard,
  CopyPlus,
  Focus,
} from "lucide";
import { zlibSync, unzlibSync, strToU8, strFromU8 } from "fflate";
import { createEngine, lights } from "./engine.js";
import {
  base,
  plan,
  catalog,
  bounds,
  furnished,
  palette,
  clamp,
  feet,
  rooms,
  piece,
  extent,
  rescale,
  rad,
} from "./data.js";
import { ready } from "./textures.js";
const icons = {
  Box,
  PanelsTopLeft,
  Footprints,
  Undo2,
  Redo2,
  Camera,
  Save,
  ChevronDown,
  House,
  Sun,
  Maximize,
  Minimize,
  MousePointer2,
  Armchair,
  PaintRoller,
  Ruler,
  Layers3,
  CircleHelp,
  Info,
  Plus,
  Minus,
  Scan,
  X,
  Sunset,
  Moon,
  Mouse,
  Hand,
  MousePointerClick,
  Move,
  Check,
  Download,
  Upload,
  FileJson,
  Link,
  Trash2,
  Copy,
  RotateCw,
  RotateCcw,
  TriangleAlert,
  Image,
  Expand,
  Grid2X2,
  BookOpen,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Shapes,
  Paintbrush,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  FolderOpen,
  BedDouble,
  Bath,
  Shirt,
  CookingPot,
  Fence,
  DoorOpen,
  Sofa,
  Clipboard,
  CopyPlus,
  Focus,
};
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const attr = (a) =>
  Object.entries(a)
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ");
const icon = (id) => {
  let [t, a, ch] = icons[id] || icons.Box;
  return `<svg aria-hidden="true" ${attr(a)}>${ch.map(([k, v]) => `<${k} ${attr(v)}/>`).join("")}</svg>`;
};
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
$$("[data-icon]").forEach((q) => (q.outerHTML = icon(q.dataset.icon)));
const canvas = $("#view"),
  drawer = $("#drawer"),
  body = $("#contents"),
  pop = $("#pop"),
  dialog = $("#dialog");
let timer;
function toast(s) {
  let a = $("#toast");
  a.textContent = s;
  a.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (a.hidden = true), 3000);
}
const key = "lydian-plan-v2",
  undo = [],
  redo = [];
const copy = (o) => JSON.parse(JSON.stringify(o)),
  find = (id) => state.items.find((o) => o.id === id),
  round = (x) => Math.round(x * 10) / 10;
let e,
  v,
  state = furnished(),
  selectedTool = "select",
  dialogType = "",
  points = [],
  rulerCursor = null,
  category = "All",
  chosenFinish = "walls",
  saved = true;
const active = () => find(v.selected);
const sizeRanges = {
  bed: [94, 180],
  living: [106, 185],
  depth: [116, 210],
  ceiling: [100, 145],
  patio: [24, 105],
};
const hex = (s) => typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s);
function validate(a) {
  if (!a || !Array.isArray(a.items) || a.items.length > 250)
    throw Error("Invalid design");
  let s = furnished();
  for (let k in s.dimensions) {
    let n = a.dimensions?.[k],
      [lo, hi] = sizeRanges[k];
    if (n !== undefined) {
      if (!Number.isFinite(n) || n < lo || n > hi)
        throw Error("Room dimension out of range");
      s.dimensions[k] = n;
    }
  }
  for (let k in s.finishes)
    if (hex(a.finishes?.[k])) s.finishes[k] = a.finishes[k];
  if (Object.hasOwn(lights, a.light)) s.light = a.light;
  let ids = new Set();
  s.items = a.items.map((o, i) => {
    if (!Object.hasOwn(catalog, o.type) || ![o.x, o.z].every(Number.isFinite))
      throw Error("Unknown furniture or missing position");
    let id = String(o.id || "import-" + i);
    if (!/^[\w-]{1,65}$/.test(id) || ids.has(id))
      throw Error("Each object needs a unique ID");
    ids.add(id);
    let p = piece(id, o.type, clamp(o.x, -200, 500), clamp(o.z, -180, 600));
    if (typeof o.name === "string") p.name = o.name.slice(0, 55);
    if (hex(o.color)) p.color = o.color;
    for (let k of ["w", "d", "h", "angle", "y"])
      if (Number.isFinite(o[k]))
        p[k] = clamp(
          o[k],
          k === "y" ? 0 : k === "angle" ? -3600 : 0.1,
          k === "angle" ? 3600 : k === "y" ? 144 : 400,
        );
    if (["floral", "linen", "stripes", "wave", "weave"].includes(o.pattern))
      p.pattern = o.pattern;
    if (typeof o.parent === "string" && ids.has(o.parent) && o.parent !== id)
      p.parent = o.parent;
    return p;
  });
  return s;
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    saved = true;
  } catch {
    saved = false;
  }
  $("#undo").disabled = !undo.length;
  $("#redo").disabled = !redo.length;
  document.body.dataset.light = state.light;
}
function before() {
  undo.push(copy(state));
  if (undo.length > 60) undo.shift();
  redo.length = 0;
}
function refresh(rebuild = false, reset = false) {
  if (rebuild) e.rebuild();
  else e.sync();
  if (reset) e.fit();
  persist();
  updateControls();
  if (!active() && selectedTool === "edit") close();
}
function historyMove(from, to) {
  if (!from.length) return;
  to.push(copy(state));
  let old = state;
  state = from.pop();
  let resized =
    JSON.stringify(old.dimensions) !== JSON.stringify(state.dimensions);
  refresh(
    resized || JSON.stringify(old.finishes) !== JSON.stringify(state.finishes),
    resized,
  );
  if (!drawer.hidden) renderPanel();
}
function showDialog(title, html, type = "") {
  dialogType = type;
  dialog.querySelector("h2").textContent = title;
  dialog.querySelector("section").innerHTML = html;
  dialog.showModal();
}
function menu(btn, html) {
  if (!pop.hidden && pop.dataset.anchor === btn) {
    pop.hidden = true;
    return;
  }
  pop.dataset.anchor = btn;
  pop.innerHTML = html;
  pop.hidden = false;
  const rc = $("#" + btn).getBoundingClientRect(),
    canvasRect = canvas.getBoundingClientRect();
  pop.style.left =
    clamp(
      btn === "rooms" ? rc.left : rc.right - pop.offsetWidth,
      9,
      canvasRect.width - pop.offsetWidth - 9,
    ) + "px";
  pop.style.top = Math.max(6, rc.bottom - canvasRect.top + 8) + "px";
}
const option = (action, text, i, on = false, extra = "") =>
  `<button data-do="${action}" class="${on ? "active-option" : ""}">${icon(i)}${esc(text)}${on ? icon("Check") : extra}</button>`;
const lightIcons = ["Sun", "Sunset", "Moon"];
function updateControls() {
  $$("[data-mode]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === v.mode);
    btn.setAttribute("aria-pressed", btn.dataset.mode === v.mode);
  });
  $$("[data-tool]").forEach((btn) =>
    btn.classList.toggle(
      "active",
      btn.dataset.tool === (selectedTool === "edit" ? "select" : selectedTool),
    ),
  );
  $("#rooms span").textContent = rooms[v.room].name;
  $("#light").innerHTML =
    icon(lightIcons[Object.keys(lights).indexOf(state.light)]) +
    "<span>" +
    esc(state.light) +
    "</span>" +
    icon("ChevronDown");
  $("#light").setAttribute("aria-label", "Lighting · " + state.light);
  document.body.dataset.view = v.mode;
  document.body.dataset.light = state.light;
  canvas.dataset.tool = selectedTool;
  $("#pad").hidden = v.mode !== "walk";
  $("#angles").hidden = v.mode !== "walk";
  $("#shotList").value = v.shot ?? "";
  let hint = (i, s) => `<span>${icon(i)}${s}</span>`;
  $("#guide").innerHTML =
    hint(
      v.mode === "plan" ? "Hand" : "Mouse",
      v.mode === "plan" ? "Drag to pan" : "Drag to orbit",
    ) +
    hint("Move", "Right-drag to pan") +
    hint("MousePointerClick", "Click to edit");
  $("#measureHint").hidden = selectedTool !== "measure";
  if (selectedTool === "measure")
    $("#measureHint").innerHTML =
      (points.length === 0
        ? "Pick a starting point"
        : points.length === 1
          ? "Pick an end point"
          : "Tap to measure again") +
      `<button data-do="close" aria-label="Done">${icon("X")}</button>`;
  e.request();
}
function overlay() {
  let html = "",
    line = "";
  function tag(x, y, t, cls = "") {
    html += `<div class="tag ${cls}" style="left:${x}px;top:${y}px">${t}</div>`;
  }
  const { X, Z, W, L } = e.bounds;
  if (v.mode === "plan" && selectedTool !== "measure" && drawer.hidden) {
    let d = state.dimensions;
    for (let [x, z, name, sz] of [
      [55, 70, "Bedroom", [d.bed, d.depth]],
      [178, 82, "Living room", [d.living, Z(173)]],
      [168, 240, "Kitchen"],
      [27, 185, "Closet"],
      [43, 303, "Bathroom"],
      [181, -26, "Balcony"],
    ]) {
      let [u, t] = e.project(X(x), Z(z));
      tag(
        u,
        t,
        name +
          (sz && e.scale > 1.44
            ? " <small>" + sz.map(feet).join(" × ") + "</small>"
            : ""),
      );
    }
    const [a, b] = e.project(0, L + 23),
      [c] = e.project(W, L + 23);
    line += `<path d="M${a} ${b - 6}v12m0 -6H${c}m0 -6v12" stroke="#756956" stroke-width="1.1" fill="none"/>`;
    tag((a + c) / 2, b, feet(W));
  }
  if (selectedTool === "measure" && points.length) {
    let [a, b] = points,
      [x, y] = e.project(a.x, a.z);
    let end = b || rulerCursor;
    if (end) {
      let [u, t] = e.project(end.x, end.z),
        len = Math.hypot(a.x - end.x, a.z - end.z);
      line += `<line x1="${x}" y1="${y}" x2="${u}" y2="${t}" stroke="#fff" stroke-width="5"/><line x1="${x}" y1="${y}" x2="${u}" y2="${t}" stroke="#b84f29" stroke-width="2.5"/><circle cx="${u}" cy="${t}" r="5" fill="#b84f29" stroke="white" stroke-width="2"/>`;
      tag(
        (x + u) / 2,
        (y + t) / 2 - 18,
        feet(len) + " · " + round(len * 2.54) + " cm",
        "measure",
      );
    }
    line += `<circle cx="${x}" cy="${y}" r="5" fill="#b84f29" stroke="white" stroke-width="2"/>`;
  }
  $("#labels").innerHTML = html;
  $("#vectors").innerHTML = line;
}
function close() {
  drawer.hidden = true;
  pop.hidden = true;
  v.selected = null;
  points = [];
  rulerCursor = null;
  selectedTool = "select";
  e.highlight();
  updateControls();
}
function showShot(index) {
  index = (Number(index) + shots.length) % shots.length;
  close();
  e.mode("walk", shots[index][1], index);
  updateControls();
}
$("#shotList").append(new Option("Photo angles", ""));
$("#shotList").options[0].disabled = true;
shots.forEach(([title], i) =>
  $("#shotList").append(
    new Option(String(i + 1).padStart(2, "0") + "  ·  " + title, String(i)),
  ),
);
$("#shotList").onchange = (event) => showShot(event.target.value);
function changeView(mode, room = v.room) {
  close();
  e.mode(mode, room);
  updateControls();
  if (mode === "walk")
    toast("Drag to look around. Use WASD or the direction pad to move.");
}
function panel(tool) {
  if (tool === "select" || (selectedTool === tool && tool !== "edit")) {
    close();
    return;
  }
  v.selected = tool === "edit" ? v.selected : null;
  e.highlight();
  selectedTool = tool;
  points = [];
  pop.hidden = true;
  drawer.hidden = tool === "measure";
  if (tool === "measure" && v.mode !== "plan") e.mode("plan", v.room);
  if (!drawer.hidden) renderPanel();
  updateControls();
}
function edit(id) {
  if (!find(id)) return;
  if (small.has(find(id).type)) v.details = true;
  v.empty = false;
  v.selected = id;
  panel("edit");
  e.request(true);
}
function download(blob, name) {
  const a = document.createElement("a"),
    url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 45000);
}
function init() {
  let link = parent.location.hash.startsWith("#sims=");
  try {
    let payload;
    if (link) {
      if (parent.location.hash.length > 160000) throw Error();
      const input = Uint8Array.from(
        atob(
          parent.location.hash
            .slice(6)
            .replaceAll("-", "+")
            .replaceAll("_", "/"),
        ),
        (s) => s.charCodeAt(0),
      );
      payload = strFromU8(unzlibSync(input, { out: new Uint8Array(512000) }));
    } else payload = localStorage.getItem(key);
    if (payload) {
      state = validate(JSON.parse(payload));
      // Update only the unedited original rug on older devices.
      const r = state.items[0];
      if (
        !link &&
        r?.id === "item-1" &&
        r.type === "rug" &&
        r.w === 80 &&
        r.d === 109 &&
        r.x === 178 &&
        r.z === 78 &&
        !r.angle &&
        r.pattern === "floral" &&
        r.color === "#e7d6be" &&
        state.dimensions.living === 124
      )
        Object.assign(r, { x: 175, w: 72, d: 108 });
    }
    if (link)
      parent.history.replaceState(
        null,
        "",
        parent.location.pathname + parent.location.search,
      );
  } catch {
    toast("Could not read the saved layout. Showing the original.");
  }
  e = createEngine(canvas, () => state);
  v = e.v;
  e.overlay = overlay;
  $("#pad").innerHTML = ["Up", "Left", "Down", "Right"]
    .map(
      (a, i) =>
        `<button data-key="${["w", "a", "s", "d"][i]}" aria-label="Move ${a.toLowerCase()}">${icon("Arrow" + a)}</button>`,
    )
    .join("");
  const { room, mode } = document.body.dataset;
  if (Object.hasOwn(rooms, room) && ["orbit", "plan", "walk"].includes(mode))
    e.mode(mode, room);
  if (!link) persist();
  updateControls();
  $("#load").hidden = true;
  if (link) {
    saved = false;
    toast("Opened a shared design. Changes stay on this device.");
  }
}
ready()
  .then(init)
  .catch((err) => {
    $("#load span").textContent =
      "The 3D view needs WebGL 2. Open in Safari or Chrome with graphics acceleration enabled.";
    console.error(err);
  });
const labels = {
  walls: "Walls",
  floor: "Wood floor",
  carpet: "Carpet",
  cabinets: "Lower cabinets",
  upper: "Upper cabinets",
  counter: "Countertops",
};
function swatches(color) {
  const colors = [...new Set([color, ...palette])];
  return `<div class="colorrow">${colors.map((c) => `<button class="${c === color ? "on" : ""}" data-do="color:${c}" style="background:${c}" aria-label="Use color ${c}" title="${c}"></button>`).join("")}<label class="custom-color">${icon("Plus")}<input type="color" id="custom" aria-label="Custom color" value="${color}"></label></div>`;
}
const field = (k, t, value, label = t) =>
  `<label class="field">${t}<input aria-label="${label}" type="number" inputmode="decimal" step="0.1" data-prop="${k}" value="${round(value)}"></label>`;
const button = (cmd, t, i = null, cls = "") =>
  `<button data-do="${cmd}" class="${cls}">${i ? icon(i) : ""}${esc(t)}</button>`;
const toggle = (k, t, val = v[k]) =>
  `<label class="toggle">${t}<input type="checkbox" role="switch" data-toggle="${k}" ${val ? "checked" : ""}></label>`;
const segment = (cmd, obj, value) =>
  `<div class="row">${Object.entries(obj)
    .map(([k, x]) =>
      button(cmd + ":" + k, x, null, value === k ? "active-option" : ""),
    )
    .join("")}</div>`;
function conflict(o) {
  if (e.collide(o) && !(o.y >= 34 && small.has(o.type)))
    return "Overlaps a wall or built-in. Check the floor plan.";
  const [w, d] = extent(o);
  for (let a of state.items) {
    if (
      a === o ||
      a.parent === o.id ||
      o.parent === a.id ||
      Math.min(a.h, o.h) < 1 ||
      o.y >= a.y + a.h - 0.6 ||
      a.y >= o.y + o.h - 0.6
    )
      continue;
    const [u, s] = extent(a);
    if (
      Math.abs(o.x - a.x) < u + w - 1.65 &&
      Math.abs(o.z - a.z) < s + d - 1.65
    )
      return "Check clearance near " + a.name + ".";
  }
  return "";
}
function report() {
  if (!active() || !$("#alert")) return;
  let msg = conflict(active());
  $("#alert").innerHTML = msg
    ? icon("TriangleAlert") + esc(msg)
    : icon("Move") +
      "Drag this piece in the model. Use the arrow keys for 1-inch steps.";
  $("#alert").classList.toggle("warn", !!msg);
}
function renderPanel(preserve = false) {
  let top = preserve ? body.scrollTop : 0;
  const title = drawer.querySelector("h2"),
    o = active();
  if (selectedTool === "edit" && o) {
    title.textContent = o.name;
    body.innerHTML = `<div class="row">${button("turn", "Rotate 90°", "RotateCw")}${button("copy", "Duplicate", "Copy")}</div>
 <h3>Size in inches</h3>
 <div class="fields">${field("w", "W", o.w, "Width") + field("d", "D", o.d, "Depth") + field("h", "H", o.h, "Height")}</div>
 <h3>Color</h3>${swatches(o.color)}
 ${
   o.pattern
     ? '<h3>Pattern</h3><div class="categories">' +
       Object.entries({
         linen: "Solid",
         floral: "Vintage",
         wave: "Waves",
         stripes: "Stripe",
         weave: "Woven",
       })
         .map(([k, s]) =>
           button(
             "pattern:" + k,
             s,
             null,
             k === o.pattern ? "active-option" : "",
           ),
         )
         .join("") +
       "</div>"
     : ""
 }
 <h3>Placement</h3><div class="fields">${field("angle", "Angle °", o.angle, "Angle") + field("y", "Lift ″", o.y, "Height above floor")}</div>
 <div class="fields" style="margin-top:7px">${field("x", "X ″", o.x) + field("z", "Z ″", o.z)}</div><p class="tip" id="alert"></p>
 <details><summary>Item name</summary><input class="name" aria-label="Item name" data-prop="name" maxlength="55" value="${esc(o.name)}"></details>
 <div class="row" style="margin-top:14px">${button("remove", "Remove", "Trash2", "danger")}${button("close", "Done", null, "primary")}</div>`;
    report();
  } else if (selectedTool === "add") {
    title.textContent = "Furnish";
    body.innerHTML = `<input type="search" id="search" class="name" placeholder="Search furniture and decor" aria-label="Search furniture"><div class="categories">${["All", ...new Set(Object.values(catalog).map((x) => x.category))].map((x) => button("category:" + x, x, null, category === x ? "active-option" : "")).join("")}</div><div id="inventory"></div>`;
    listCatalog();
  } else if (selectedTool === "finish") {
    title.textContent = "Finishes";
    body.innerHTML = `<div class="stack">${Object.entries(labels)
      .map(
        ([k, name]) =>
          `<button style="justify-content:flex-start" data-do="surface:${k}" class="${k === chosenFinish ? "active-option" : "outline"}"><i style="width:26px;height:24px;box-shadow:inset 0 0 0 1px #2221;background:${state.finishes[k]};border-radius:5px"></i>${name}${k === chosenFinish ? icon("Check") : ""}</button>`,
      )
      .join(
        "",
      )}</div><h3>${labels[chosenFinish]} color</h3>${swatches(state.finishes[chosenFinish])}<div class="row" style="margin-top:20px">${button("restorefinish", "Original color", "RotateCcw")}</div>`;
  } else if (selectedTool === "layer") {
    title.textContent = "Layers";
    body.innerHTML = `<h3>3D walls</h3>${segment("walls", { auto: "Cutaway", full: "Full", low: "Low" }, v.level)}
 ${toggle("empty", "Furniture", !v.empty)}${toggle("details", "Accessories & fridge details")}${toggle("lighting", "Pendant lights")}${toggle("snap", "Snap to 3 inches")}
 <div class="row">${button("spec", "Room dimensions", "Ruler")}</div><h3>Furniture · ${state.items.length}</h3>
 <div id="items">${state.items.map((o) => `<button data-do="edit:${o.id}"><i style="background:${o.color}"></i>${esc(o.name)}<small>${round(o.w)} × ${round(o.d)}″</small></button>`).join("")}</div>`;
  }
  body.scrollTop = top;
}
function listCatalog() {
  if (!$("#inventory")) return;
  let search = $("#search").value.toLowerCase();
  let available = Object.values(catalog).filter((o) =>
    search
      ? (o.name + " " + o.category + " " + o.type)
          .toLowerCase()
          .includes(search)
      : category === "All" || category === o.category,
  );
  $("#inventory").innerHTML =
    available
      .map(
        (o) =>
          `<button data-do="add:${o.type}"><img alt="" loading="lazy" src="pieces/${o.type}.webp">${o.name}<small>${o.w} × ${o.d}″</small></button>`,
      )
      .join("") || "<p>Try a different name.</p>";
}
function update(o, patch) {
  let prev = { ...o };
  Object.assign(o, patch);
  if ("angle" in patch) o.angle = round(((o.angle % 360) + 360) % 360);
  for (let a of state.items.filter((a) => a.parent === o.id)) {
    let t = (o.angle - prev.angle) * rad,
      dx = a.x - prev.x,
      dz = a.z - prev.z;
    a.x = round(o.x + dx * Math.cos(t) + dz * Math.sin(t));
    a.z = round(o.z + dz * Math.cos(t) - dx * Math.sin(t));
    a.angle = round((a.angle + o.angle - prev.angle) % 360);
    a.y = round(a.y + o.h - prev.h + o.y - prev.y);
  }
}
function itemChange(patch) {
  if (!active()) return;
  before();
  update(active(), patch);
  refresh();
  renderPanel(true);
}
function addItem(kind, other) {
  if (state.items.length >= 250) {
    toast("This design already has 250 pieces.");
    return;
  }
  const [x1, z1, x2, z2] = e.roomRect(),
    { W, X, Z } = e.bounds;
  let id = "f" + Date.now().toString(36);
  let o = other
    ? { ...other, id, x: other.x + 8, z: other.z + 8 }
    : piece(id, kind, Math.round((x1 + x2) / 2), Math.round((z1 + z2) / 2));
  if (!other) {
    if (small.has(kind)) v.details = true;
    if (v.room === "all") {
      o.x = X(155);
      o.z = Z(157);
    }
    if (small.has(kind) && catalog[kind].category === "Kitchen") {
      o.x = X(150);
      o.z = Z(256);
      o.y = 36;
    }
    if (
      small.has(kind) &&
      catalog[kind].category === "Objects" &&
      v.room === "desk"
    ) {
      o.y = 30;
      o.x = X(223);
      o.z = Z(142);
    }
    if (kind === "art" || kind === "curtain") {
      o.y = kind === "art" ? 41 : 2;
      o.x = v.room === "bedroom" ? 1 : W - 1;
      o.z = v.room === "bedroom" ? Z(53) : Z(69);
      o.angle = v.room === "bedroom" ? 90 : -90;
    }
    if (kind === "art" && v.room !== "bedroom") {
      o.x = W - 1.1;
    }
    if (kind === "rug" || kind === "smallrug" || kind === "roundrug") o.y = 0.5;
    else if (!["art", "curtain"].includes(kind) && conflict(o)) {
      let start = { ...o },
        done = false;
      for (let r = 4; r < 135 && !done; r += 5)
        for (let a = 0; a < 6.28; a += 0.44) {
          o.x = Math.round(start.x + Math.cos(a) * r);
          o.z = Math.round(start.z + Math.sin(a) * r);
          if (o.x > x1 && o.x < x2 && o.z > z1 && o.z < z2 && !conflict(o)) {
            done = true;
            break;
          }
        }
      if (!done) o = start;
    }
  }
  before();
  state.items.push(o);
  v.empty = false;
  e.sync();
  edit(o.id);
  persist();
  const [x, y] = e.project(o.x, o.z);
  if (
    x < 350 ||
    x > canvas.clientWidth - 40 ||
    y < 60 ||
    y > canvas.clientHeight - 60
  ) {
    v.focus.set(o.x, o.h / 2, o.z);
    e.request();
  }
}
function about() {
  const dims = state.dimensions;
  showDialog(
    "Apartment dimensions",
    `<p>Lydian A1 · 1 bed, 1 bath · 630 sq ft listed</p><p>The A1 tour matches the photographed doors and closet. These clear spans are estimates. Choose a starting scale or enter your own measurements in inches.</p>
 ${segment("preset", { tour: "A1 tour", photo: "Printed plan" }, "")}
 <div style="margin:13px 0">${Object.entries({
   bed: "Bedroom width",
   living: "Living room width",
   depth: "Bedroom depth",
   ceiling: "Ceiling height",
   patio: "Balcony depth",
 })
   .map(([k, s]) => field(k, s, dims[k]))
   .join("")}</div>
 <p>Changing the bedroom depth shifts the entry end of the apartment. Furniture keeps its size. Check clearances after resizing.</p><p class="warn" id="sizeError"></p><div class="row">${button("dismiss", "Cancel")}${button("apply", "Apply dimensions", null, "primary")}</div>`,
    "scale",
  );
}
function help() {
  showDialog(
    "Using Lydian Studio",
    `<h3>Explore</h3><p>Drag to orbit, right-drag or Shift-drag to pan, and scroll to zoom. On a touchscreen, pinch to zoom or pan with two fingers. Choose a room for a closer look.</p>
 <h3>Walkthrough</h3><p>Drag to look around. Choose a photo angle for one of 28 reconstructed camera positions. Use WASD, the arrow keys or the direction pad to move. Use the room menu to jump to another viewpoint.</p>
 <h3>Try a layout</h3><p>Select a piece, then drag it or edit its dimensions. R rotates it. X measures from the headboard wall and Z from the window wall to the piece’s center. Measure checks the distance between two floor points.</p>
 <h3>Try a design with ChatGPT</h3><p>Use Save design to download the editable JSON. Attach it to a chat with your ideas. Open a revised JSON file here to preview the changes. Designs autosave in this browser. Copy design link shares a snapshot. Other people can try changes in their own copy.</p>
 <p>The geometry is an estimate based on photos and the A1 tour. Check critical measurements in person. The view outside and personal keepsakes are illustrative.</p>
 <div class="row">${button("spec", "Dimensions", "Ruler")}${button("dismiss", "Done", null, "primary")}</div>`,
  );
}
function savePNG() {
  const current = v.selected;
  if (current) {
    v.selected = null;
    e.highlight();
  }
  const url = e.snapshot(),
    img = new ImageConstructor();
  if (current) {
    v.selected = current;
    e.highlight();
    e.request();
  }
  img.onload = () => {
    const a = document.createElement("canvas");
    a.width = img.width;
    a.height = img.height;
    const g = a.getContext("2d");
    g.fillStyle = "#f6f6f3";
    g.fillRect(0, 0, img.width, img.height);
    g.drawImage(img, 0, 0);
    a.toBlob((blob) => download(blob, "Lydian-view.png"), "image/png");
  };
  img.src = url;
}
const ImageConstructor = window.Image;
async function share() {
  const layout = {
    ...state,
    items: state.items.map((o) =>
      Object.fromEntries(
        Object.entries(o).filter(
          ([k, v]) => k === "type" || v !== catalog[o.type][k],
        ),
      ),
    ),
  };
  let bytes = zlibSync(strToU8(JSON.stringify(layout)), { level: 9 });
  let url =
    parent.location.origin +
    parent.location.pathname +
    "#sims=" +
    btoa(String.fromCharCode(...bytes))
      .replaceAll("+", "-")
      .replaceAll("/", "_");
  try {
    await navigator.clipboard.writeText(url);
    toast("Link copied. Anyone with it can open their own copy.");
  } catch {
    showDialog(
      "Copy this design link",
      `<p>Anyone with this link can open a copy in their browser.</p><input class="name" readonly aria-label="Layout link" value="${esc(url)}">`,
    );
    dialog.querySelector("input").select();
  }
}
function replaceLayout(s) {
  before();
  state = s;
  close();
  Object.assign(v, {
    empty: false,
    level: "auto",
    details: true,
    lighting: true,
  });
  e.rebuild();
  changeView("orbit", "all");
  persist();
}
document.addEventListener("click", async (ev) => {
  const btn = ev.target.closest("button");
  if (!btn || !v) return;
  const { mode, tool } = btn.dataset;
  if (mode) {
    changeView(mode);
    return;
  }
  if (tool) {
    panel(tool);
    return;
  }
  let [cmd, arg] = (btn.dataset.do || btn.id).split(":");
  if (!["light", "rooms", "save"].includes(cmd)) pop.hidden = true;
  switch (cmd) {
    case "save":
      menu(
        "save",
        `<p>${saved ? "Autosaved on this device" : "Save a copy before leaving"}</p><hr>` +
          option(
            "json",
            "Editable design",
            "FileJson",
            false,
            "<small>JSON</small>",
          ) +
          option("link", "Copy design link", "Link") +
          option("photo", "Save image", "Camera", false, "<small>PNG</small>") +
          option("model", "3D model", "Box", false, "<small>GLB</small>") +
          "<hr>" +
          option("open", "Open design", "FolderOpen") +
          option("reset", "Restore original", "RotateCcw"),
      );
      break;
    case "copy":
      if (active()) addItem(active().type, active());
      break;
    case "remove":
      if (active()) {
        before();
        const id = v.selected;
        state.items = state.items.filter((a) => a.id !== id && a.parent !== id);
        close();
        refresh();
      }
      break;
    case "turn":
      itemChange({ angle: active().angle + 90 });
      break;
    case "edit":
      edit(arg);
      break;
    case "pattern":
      itemChange({ pattern: arg });
      break;
    case "category":
      category = arg;
      renderPanel();
      break;
    case "add":
      addItem(arg);
      break;
    case "walls":
      v.level = arg;
      if (v.mode === "plan") e.mode("orbit");
      e.request(true);
      updateControls();
      renderPanel(true);
      break;
    case "surface":
      chosenFinish = arg;
      renderPanel(true);
      break;
    case "color":
    case "restorefinish":
      colorChange(cmd === "color" ? arg : furnished().finishes[chosenFinish]);
      break;
    case "undo":
      historyMove(undo, redo);
      break;
    case "redo":
      historyMove(redo, undo);
      break;
    case "fit":
      e.fit();
      break;
    case "plus":
    case "minus":
      e.zoom(cmd === "plus" ? 1.24 : 1 / 1.24);
      break;
    case "spec":
      dialog.close();
      about();
      break;
    case "help":
      help();
      break;
    case "preset": {
      const d = arg === "tour" ? base : plan;
      $$("#dialog [data-prop]").forEach((n) => (n.value = d[n.dataset.prop]));
      $$('#dialog [data-do^="preset:"]').forEach((n) =>
        n.classList.toggle("active-option", n === btn),
      );
      break;
    }
    case "apply": {
      const dims = {};
      for (let q of $$("#dialog [data-prop]")) {
        const k = q.dataset.prop,
          [lo, hi] = sizeRanges[k],
          n = Number(q.value);
        if (n < lo || n > hi) {
          $("#sizeError").textContent =
            "Enter a value between " +
            lo +
            " and " +
            hi +
            " inches for " +
            q.getAttribute("aria-label").toLowerCase() +
            ".";
          q.focus();
          return;
        }
        dims[k] = round(n);
      }
      before();
      rescale(state, dims);
      dialog.close();
      close();
      refresh(true, true);
      toast("Dimensions updated");
      break;
    }
    case "dismiss":
      dialog.close();
      break;
    case "prevShot":
      showShot((v.shot ?? 0) - 1);
      break;
    case "nextShot":
      showShot((v.shot ?? -1) + 1);
      break;
    case "shots":
      showShot(
        Math.max(
          0,
          shots.findIndex((s) => s[1] === v.room),
        ),
      );
      break;
    case "rooms":
      menu(
        "rooms",
        option("shots", "Photo angles", "Camera", false, "<small>28</small>") +
          "<hr>" +
          Object.entries(rooms)
            .map(
              ([k, r], i) =>
                (i === 8 ? "<hr><p>Close-ups</p>" : "") +
                option(
                  "room:" + k,
                  r.name,
                  [
                    "House",
                    "Sofa",
                    "BedDouble",
                    "CookingPot",
                    "Bath",
                    "Shirt",
                    "Fence",
                    "DoorOpen",
                    "BookOpen",
                    "Sofa",
                    "CookingPot",
                    "Layers3",
                  ][i],
                  k === v.room,
                ),
            )
            .join("") +
          "<hr>" +
          option("spec", "Room dimensions", "Ruler"),
      );
      break;
    case "room":
      changeView(v.mode, arg);
      break;
    case "light":
      menu(
        "light",
        Object.keys(lights)
          .map((k, i) =>
            option("setlight:" + k, k, lightIcons[i], state.light === k),
          )
          .join(""),
      );
      break;
    case "setlight":
      before();
      state.light = arg;
      persist();
      updateControls();
      break;
    case "expand": {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.body.classList.contains("full"))
        document.body.classList.remove("full");
      else
        try {
          await document.documentElement.requestFullscreen();
        } catch {
          document.body.classList.add("full");
        }
      btn.innerHTML = icon(
        document.fullscreenElement || document.body.classList.contains("full")
          ? "Minimize"
          : "Maximize",
      );
      break;
    }
    case "close":
      close();
      break;
    case "json":
      download(
        new Blob([JSON.stringify(designFile(state, e), null, 2)], {
          type: "application/json",
        }),
        "Lydian-design.json",
      );
      break;
    case "link":
      await share();
      break;
    case "photo":
      savePNG();
      break;
    case "model":
      toast("Preparing 3D model…");
      try {
        download(await e.exportGLB(), "Lydian-apartment.glb");
        toast("3D model ready");
      } catch (err) {
        console.error(err);
        toast("Export failed. You can still save an editable design.");
      }
      break;
    case "reset":
      showDialog(
        "Restore the original layout?",
        `<p>This replaces the current layout with the apartment from your photos. You can undo the change.</p><div class="row">${button("dismiss", "Cancel")}${button("restore", "Restore", null, "primary")}</div>`,
      );
      break;
    case "restore":
      dialog.close();
      replaceLayout(furnished());
      break;
    case "open":
      $("#file").click();
      break;
  }
});
function colorChange(c) {
  if (!hex(c)) return;
  if (selectedTool === "edit") itemChange({ color: c });
  if (selectedTool === "finish") {
    before();
    state.finishes[chosenFinish] = c;
    refresh(true);
    renderPanel(true);
  }
}
$("#file").onchange = async (ev) => {
  let f = ev.target.files[0];
  if (!f) return;
  try {
    if (f.size > 2000000) throw Error();
    const a = validate(JSON.parse(await f.text()));
    replaceLayout(a);
    toast("Design loaded. Undo returns to your previous layout.");
  } catch (err) {
    toast("Choose a valid Lydian design JSON file.");
  }
  ev.target.value = "";
};
body.addEventListener("input", (ev) => {
  if (ev.target.id === "search") listCatalog();
});
body.addEventListener("change", (ev) => {
  const q = ev.target,
    k = q.dataset.prop,
    t = q.dataset.toggle;
  if (t) {
    v[t] = t === "empty" ? !q.checked : q.checked;
    e.request(true);
    return;
  }
  if (q.id === "custom") {
    colorChange(q.value);
    return;
  }
  if (!k || !active()) return;
  if (k === "name") {
    itemChange({ name: q.value.trim() || catalog[active().type].name });
    return;
  }
  if (!q.value || !Number.isFinite(+q.value)) {
    renderPanel(true);
    return;
  }
  itemChange({
    [k]: round(
      clamp(
        +q.value,
        k === "angle"
          ? -3600
          : k === "z"
            ? -120
            : k === "x"
              ? -60
              : k === "y"
                ? 0
                : 0.1,
        k === "angle" ? 3600 : k === "y" ? 144 : 450,
      ),
    ),
  });
});
document.addEventListener("pointerdown", (ev) => {
  if (!ev.target.closest("#pop,#save,#rooms,#light")) pop.hidden = true;
});
dialog.addEventListener("click", (ev) => {
  if (ev.target === dialog) dialog.close();
});

// Input is shared between mouse, touch and pen. A drag moves a selected piece only.
let pointers = new Map(),
  gesture = null,
  held = new Set(),
  motion = null;
const coord = (ev) => {
  let rect = canvas.getBoundingClientRect();
  return [ev.clientX - rect.left, ev.clientY - rect.top];
};
const distance = ([x, y], [u, w]) => Math.hypot(x - u, y - w);
const midpoint = ([x, y], [u, w]) => [(x + u) / 2, (y + w) / 2];
function measureAt(x, y, snap) {
  const p = e.floorAt(x, y);
  if (!p) return;
  if (snap && points.length) {
    if (Math.abs(p.x - points[0].x) < Math.abs(p.z - points[0].z))
      p.x = points[0].x;
    else p.z = points[0].z;
  }
  return p;
}
canvas.oncontextmenu = (ev) => ev.preventDefault();
canvas.onpointerdown = (ev) => {
  if (!v) return;
  canvas.focus({ preventScroll: true });
  canvas.setPointerCapture(ev.pointerId);
  const [x, y] = coord(ev);
  pointers.set(ev.pointerId, [x, y]);
  if (pointers.size >= 2) {
    gesture = { multi: true };
    return;
  }
  const pan = ev.button !== 0 || ev.shiftKey || ev.altKey;
  let id =
    v.mode === "walk" || selectedTool === "measure" ? null : e.pick(x, y);
  let obj = active();
  let move = !pan && obj && id === obj.id;
  gesture = {
    x,
    y,
    id,
    sx: x,
    sy: y,
    move,
    pan,
    drag: false,
    obj: move ? { ...obj } : null,
    p: move ? e.floorAt(x, y, obj.y) : null,
  };
};
canvas.onpointermove = (ev) => {
  if (!v) return;
  const [x, y] = coord(ev);
  if (!gesture || !pointers.has(ev.pointerId)) {
    if (selectedTool === "measure" && points.length === 1) {
      rulerCursor = measureAt(x, y, ev.shiftKey);
      overlay();
    }
    return;
  }
  let old = [...pointers.values()];
  pointers.set(ev.pointerId, [x, y]);
  if (gesture.multi) {
    if (pointers.size !== 2) return;
    let now = [...pointers.values()],
      pt = midpoint(...now),
      prev = midpoint(...old);
    if (v.mode !== "walk") e.pan(pt[0] - prev[0], pt[1] - prev[1]);
    e.zoom(
      clamp(distance(...now) / Math.max(1, distance(...old)), 0.8, 1.25),
      ...pt,
    );
    return;
  }
  let g = gesture;
  if (!g.drag && distance([g.sx, g.sy], [x, y]) < 4) return;
  const dx = x - g.x,
    dy = y - g.y;
  if (g.move && active() && g.p) {
    if (!g.drag) before();
    const p = e.floorAt(x, y, g.obj.y);
    if (p) {
      let move = (t) => (v.snap ? Math.round(t / 3) * 3 : round(t));
      update(active(), {
        x: move(clamp(g.obj.x + p.x - g.p.x, -30, e.bounds.W + 30)),
        z: move(
          clamp(
            g.obj.z + p.z - g.p.z,
            -state.dimensions.patio - 30,
            e.bounds.L + 30,
          ),
        ),
      });
      e.sync();
      for (let k of ["x", "z"]) {
        let field = body.querySelector("[data-prop=" + k + "]");
        if (field) field.value = active()[k];
      }
      report();
    }
  } else if ((g.pan || v.mode === "plan") && v.mode !== "walk") e.pan(dx, dy);
  else e.orbit(dx, dy);
  e.request(false, true);
  g.drag = true;
  g.x = x;
  g.y = y;
};
function endPointer(ev) {
  if (!pointers.has(ev.pointerId)) return;
  pointers.delete(ev.pointerId);
  let g = gesture;
  if (!pointers.size) gesture = null;
  if (!g || g.multi || ev.type === "pointercancel") {
    if (g?.drag && g.move) persist();
    e.request(true);
    return;
  }
  if (g.drag) {
    if (g.move) persist();
    e.request(true);
    return;
  }
  if (selectedTool === "measure" && ev.button === 0) {
    if (points.length === 2) points = [];
    let p = measureAt(g.x, g.y, ev.shiftKey);
    if (p) {
      points.push(p);
      rulerCursor = null;
      updateControls();
    }
    return;
  }
  if (v.mode === "walk" || g.pan) return;
  if (g.id) edit(g.id);
  else close();
}
canvas.onpointerup = endPointer;
canvas.onpointercancel = endPointer;
canvas.addEventListener(
  "wheel",
  (ev) => {
    if (!v) return;
    ev.preventDefault();
    if (v.mode === "walk" && !ev.ctrlKey) e.move(0, -Math.sign(ev.deltaY) * 9);
    else
      e.zoom(
        Math.exp(
          -clamp(ev.deltaY * (ev.deltaMode ? 20 : 1) * 0.00175, -0.45, 0.45),
        ),
        ...coord(ev),
      );
  },
  { passive: false },
);
const moveKeys = {
  w: [0, 1],
  s: [0, -1],
  a: [-1, 0],
  d: [1, 0],
  arrowup: [0, 1],
  arrowdown: [0, -1],
  arrowleft: [-1, 0],
  arrowright: [1, 0],
};
function walkKey(k) {
  if (v.mode !== "walk") return;
  held.add(k);
  if (motion) return;
  let last = performance.now();
  function step(t) {
    if (v.mode !== "walk" || !held.size) {
      motion = null;
      e.request();
      return;
    }
    let speed = clamp(t - last, 7, 65) * 0.058,
      x = 0,
      y = 0;
    last = t;
    for (let q of held) {
      let [i, j] = moveKeys[q];
      x += i;
      y += j;
    }
    e.move(x * speed, y * speed);
    motion = requestAnimationFrame(step);
  }
  e.move(moveKeys[k][0] * 2.4, moveKeys[k][1] * 2.4);
  motion = requestAnimationFrame(step);
}
$("#pad").addEventListener("pointerdown", (ev) => {
  const btn = ev.target.closest("[data-key]");
  if (btn) {
    btn.setPointerCapture(ev.pointerId);
    walkKey(btn.dataset.key);
  }
});
for (let k of ["pointerup", "pointercancel", "lostpointercapture"])
  $("#pad").addEventListener(k, () => held.clear());
window.addEventListener("blur", () => held.clear());
window.addEventListener("keyup", (ev) => held.delete(ev.key.toLowerCase()));
window.addEventListener("keydown", (ev) => {
  if (!v || dialog.open) return;
  let k = ev.key.toLowerCase();
  if (ev.target.tagName === "SELECT") return;
  if (ev.target.tagName === "INPUT") {
    if (k === "enter") ev.target.blur();
    return;
  }
  if ((ev.metaKey || ev.ctrlKey) && ["z", "y"].includes(k)) {
    ev.preventDefault();
    if (k === "y" || ev.shiftKey) historyMove(redo, undo);
    else historyMove(undo, redo);
    return;
  }
  if (k === "escape") {
    if (document.body.classList.contains("full"))
      document.body.classList.remove("full");
    else if (v.mode === "walk") changeView("orbit");
    else close();
    return;
  }
  if (v.mode === "walk" && Object.hasOwn(moveKeys, k)) {
    ev.preventDefault();
    if (!ev.repeat) walkKey(k);
    return;
  }
  let o = active();
  if (!o) return;
  if (k === "r") itemChange({ angle: o.angle + 90 });
  if (k === "delete" || k === "backspace") {
    ev.preventDefault();
    $("button[data-do=remove]")?.click();
  }
  if (k.startsWith("arrow") && moveKeys[k]) {
    ev.preventDefault();
    let [x, z] = moveKeys[k],
      step = ev.shiftKey ? 6 : 1;
    itemChange({ x: round(o.x + x * step), z: round(o.z - z * step) });
  }
});
document.addEventListener("fullscreenchange", () => {
  $("#expand").innerHTML = icon(
    document.fullscreenElement ? "Minimize" : "Maximize",
  );
});
