import { mirrorPass } from "./reflection.js";
import { shots, setStation } from "./views.js";
import { small } from "./accents.js";
import * as T from "three";
import { bounds, clamp, rooms, rad, extent } from "./data.js";
import { dispose, group, shade, put, mat, box } from "./shape.js";
import { shell } from "./home.js";
import { furniture, orient } from "./furniture.js";
const V = (x, y, z) => new T.Vector3(x, y, z);
const TAU = 2 * Math.PI;
export const lights = {
  Daylight: [0xfffaf2, 0xe1d6c9, 2.05, 0xfff3dc, 1.52, 0xe4efff, 0.86],
  "Golden hour": [0xffdec3, 0xfddbb4, 1.77, 0xffbb83, 1.94, 0xfbe1cb, 0.67],
  Evening: [0xabbfef, 0xe5c7b0, 1.14, 0xffd29e, 0.68, 0xc1d1f3, 0.56],
};
function lighting(scene) {
  let ambient = new T.HemisphereLight(),
    sun = new T.DirectionalLight(),
    fill = new T.DirectionalLight();
  const point = new T.PointLight(0xffd2a0, 0, 244, 2);
  point.position.set(135, 95, 245);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -315,
    right: 315,
    top: 315,
    bottom: -315,
    near: 50,
    far: 1300,
  });
  sun.shadow.normalBias = 0.34;
  sun.shadow.bias = -0.00013;
  sun.shadow.radius = 3;
  scene.add(ambient, sun, sun.target, fill, point);
  return (name, mode) => {
    let [a, g, i, c, d, f, k] = lights[name];
    ambient.color.set(a);
    ambient.groundColor.set(g);
    ambient.intensity = i;
    sun.color.set(c);
    sun.intensity = d;
    sun.target.position.set(120, 10, 164);
    sun.position.set(-130, name === "Golden hour" ? 310 : 665, -105);
    fill.color.set(f);
    fill.intensity = k;
    fill.position.set(125, 170, 210);
    point.intensity =
      name === "Evening" ? 16600 : name === "Golden hour" ? 7400 : 2900;
    if (mode === "walk") {
      ambient.intensity *= 1.16;
      point.intensity += 4900;
    }
  };
}
// Small-radius screen space ambient occlusion. A depth-aware falloff keeps silhouettes clean.
function finish(renderer) {
  const rt = new T.WebGLRenderTarget(2, 2, {
    depthTexture: new T.DepthTexture(2, 2),
    samples: 4,
    magFilter: T.LinearFilter,
    minFilter: T.LinearFilter,
  });
  rt.texture.colorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    beauty: { value: rt.texture },
    depth: { value: rt.depthTexture },
    ip: { value: new T.Matrix4() },
    res: { value: new T.Vector2() },
    radius: { value: 10 },
    persp: { value: 0 },
    gain: { value: 1 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 v;
 uniform sampler2D beauty;uniform highp sampler2D depth;uniform mat4 ip;uniform vec2 res;uniform float radius,persp,gain;
 vec3 positionAt(vec2 uv){
 float z=texture2D(depth,uv).r;vec4 p=ip*vec4(uv*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
 vec3 delta(vec3 p,vec2 d){vec3 a=positionAt(v+d)-p,b=p-positionAt(v-d);return abs(a.z)<abs(b.z)?a:b;}
 void main(){
 vec4 color=texture2D(beauty,v);
 if(color.a<0.001)discard;
 vec3 pt=positionAt(v);
 float ao=0.;
 if(texture2D(depth,v).r<.99999&&color.a>.97){
 vec3 N=normalize(cross(delta(pt,vec2(1./res.x,0.)),delta(pt,vec2(0.,1./res.y))));
 float angle=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 vec2 dir=vec2(cos(angle),sin(angle));
 float size=clamp(radius/mix(1.,max(.1,-pt.z),persp),4.,58.);
 for(int i=0;i<22;i++){
 float r=(float(i)+.65)/22.;
 vec2 sampleUV=v+dir*(1.35+size*r*r)/res;
 vec3 diff=positionAt(sampleUV)-pt;
 float distance=length(diff);
 ao+=max(0.,dot(N,diff)/(distance+.02)-.065)*(1.-smoothstep(1.,23.,distance));
 dir=mat2(-.737,-.676,.676,-.737)*dir;
 }
 }
 color.rgb*=gain*(1.-clamp(ao*.081,0.,.58));
 gl_FragColor=linearToOutputTexel(color);
 }`,
  });
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));
  return (world, camera, pixels) => {
    const size = renderer.getDrawingBufferSize(uniforms.res.value);
    if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y);
    uniforms.ip.value.copy(camera.projectionMatrixInverse);
    uniforms.persp.value = camera.isPerspectiveCamera ? 1 : 0;
    uniforms.radius.value = pixels * 18 * renderer.getPixelRatio();
    renderer.setRenderTarget(rt);
    renderer.render(world, camera);
    renderer.setRenderTarget(null);
    renderer.render(scene, cam);
  };
}
export function createEngine(canvas, getState) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0x000000, 0);
  const scene = new T.Scene(),
    model = group(scene),
    stage = group(scene),
    objects = group(model),
    setLights = lighting(scene);
  const reflect = mirrorPass(scene, renderer),
    post = finish(renderer),
    ortho = new T.OrthographicCamera(-200, 200, 200, -200, 2, 2400),
    perspective = new T.PerspectiveCamera(65, 1, 0.65, 2600);
  const ray = new T.Raycaster(),
    nodes = new Map();
  const v = {
    mode: "orbit",
    room: "all",
    zoom: 1,
    az: -1.02,
    el: 0.78,
    focus: V(120, 34, 164),
    eye: V(137, 62, 269),
    yaw: 0,
    pitch: -0.13,
    level: "auto",
    details: true,
    lighting: true,
    empty: false,
    snap: false,
    selected: null,
    grid: false,
  };
  let home,
    b,
    camera = ortho,
    width = 1,
    height = 1,
    frame,
    selection,
    px = 1,
    dirty = true,
    baseZoom = 1,
    panOffset = 0;
  let lastLevel = "",
    lastLight = "",
    lastSize = 0;
  const get = (id) => getState().items.find((o) => o.id === id);
  function rebuild() {
    if (home) dispose(home.root);
    for (const c of [...stage.children]) dispose(c);
    home = shell(getState());
    model.add(home.root);
    b = bounds(getState().dimensions);
    shade(
      stage,
      b.W / 2 + 4,
      -9,
      b.L / 2 + 5,
      b.W * 1.025,
      b.L * 0.994,
      0.29,
      11,
    );
    shade(stage, b.W / 2, -8.9, b.L / 2, b.W * 0.89, b.L * 0.89, 0.38, 6);
    shade(stage, b.X(179), -8, -24, 136, 72, 0.29, 15);
    sync();
  }
  function sync() {
    const list = getState().items;
    for (let [id, m] of nodes)
      if (!get(id)) {
        dispose(m);
        nodes.delete(id);
      }
    for (let o of list) {
      let m = nodes.get(o.id),
        key = [o.type, o.color, o.pattern].join();
      if (!m || m.userData.key !== key) {
        if (m) dispose(m);
        m = furniture(o);
        objects.add(m);
        nodes.set(o.id, m);
        m.userData.key = key;
      }
      orient(m, o);
    }
    highlight();
    request(true);
  }
  function highlight() {
    if (selection) {
      selection.children[0]?.material.dispose();
      dispose(selection);
      selection = null;
    }
    let o = get(v.selected);
    if (!o || v.empty) return;
    let w = o.w / 2 + 1.6,
      d = o.d / 2 + 1.6,
      y = o.h + o.y + 0.7;
    selection = group(scene, o.x, 0, o.z, o.angle);
    const marker = new T.MeshBasicMaterial({
      color: 0xdf572b,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      opacity: 0.94,
    });
    const edge = (x, h, z, a, b, c) => {
      let q = box(selection, marker, x, h, z, a, b, c);
      q.renderOrder = 5;
    };
    for (let s of [-1, 1]) {
      edge(0, o.y + 0.7, d * s, 2 * w, 0.52, 0.65);
      edge(w * s, o.y + 0.7, 0, 0.65, 0.52, 2 * d);
      if (v.mode !== "plan")
        for (let t of [-1, 1]) {
          edge(w * s, y - 1, d * t, 0.64, 2.6, 0.64);
          edge((w - 1.6) * s, y, d * t, 3.4, 0.64, 0.64);
          edge(w * s, y, (d - 1.6) * t, 0.64, 0.64, 3.4);
        }
    }
  }
  function roomRect() {
    let { X, Z } = b;
    let [x1, z1, x2, z2] = rooms[v.room].rect;
    return [X(x1), Z(z1), X(x2), Z(z2)];
  }
  function fit(reset = true) {
    let [x1, z1, x2, z2] = roomRect(),
      all = v.room === "all";
    if (v.mode === "walk") {
      const r = rooms[v.room],
        [x, z, u, w] = r.eye;
      v.eye.set(b.X(x), 62, b.Z(z));
      v.yaw = Math.atan2(b.X(u) - v.eye.x, v.eye.z - b.Z(w));
      v.pitch = r.pitch ?? (v.room === "bath" ? -0.35 : -0.165);
      v.zoom = 1;
      if (v.shot != null) setStation(v, b, v.shot);
    } else {
      if (reset) {
        v.az =
          v.mode === "plan"
            ? 0
            : all
              ? width < height * 0.85
                ? -0.3
                : -1.01
              : ({
                  bedroom: 0.43,
                  bath: 2.1,
                  closet: 2.5,
                  kitchen: -0.66,
                  entry: -0.4,
                  living: -0.63,
                  balcony: -2.9,
                }[v.room] ?? -0.81);
        v.el = v.mode === "plan" ? Math.PI / 2 - 0.00001 : all ? 0.814 : 0.74;
        v.zoom = 1;
      }
      v.focus.set(
        (x1 + x2) / 2,
        v.mode === "plan" ? 0 : all ? 39 : 27,
        (z1 + z2) / 2,
      );
      if (all && v.mode !== "plan") {
        v.focus.z += 12;
        v.focus.x += 5;
      }
    }
    baseZoom = optimal();
    request(true);
  }
  function optimal() {
    const [x1, z1, x2, z2] = roomRect(),
      dx = x2 - x1,
      dz = z2 - z1;
    let sn = Math.abs(Math.sin(v.az)),
      cs = Math.abs(Math.cos(v.az)),
      h = v.room === "all" ? 85 : 73;
    let x = cs * dx + sn * dz,
      y =
        (cs * dz + sn * dx) * Math.sin(v.el) +
        (v.mode === "plan" ? 0 : h * Math.cos(v.el));
    let hpad = width <= 700 ? 30 : 158,
      vpad = width <= 700 ? 138 : 135;
    if (v.mode === "plan") {
      hpad += 45;
      vpad += 25;
    }
    let fw = Math.max(width * 0.66, width - hpad),
      fh = Math.max(height * 0.68, height - vpad);
    return Math.min(fw / x, fh / y) * (v.mode === "plan" ? 0.98 : 1.01);
  }
  function resize() {
    let rc = canvas.getBoundingClientRect();
    width = rc.width;
    height = rc.height;
    const pr = Math.min(
      devicePixelRatio || 1,
      Math.sqrt(2600000 / (width * height)),
      2.25,
    );
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height, false);
    if (!lastSize) fit();
    else if (
      width < height * 0.85 !== lastSize < 0.85 &&
      v.room === "all" &&
      v.mode === "orbit"
    )
      fit();
    else baseZoom = optimal();
    lastSize = width / height;
    request();
  }
  function look() {
    camera = v.mode === "walk" ? perspective : ortho;
    const mobile = width <= 700;
    let panel = document.querySelector("#drawer:not([hidden])");
    let offX = panel && !mobile ? Math.min(width * 0.15, 157) : 0;
    let offY =
      panel && mobile
        ? -Math.min(155, height * 0.2)
        : mobile
          ? -16
          : v.mode === "plan"
            ? -15
            : 0;
    if (camera === perspective) {
      perspective.aspect = width / height;
      const fov =
        v.shot == null
          ? width / height < 0.85
            ? 86
            : 72
          : clamp(
              (2 *
                Math.atan(
                  Math.tan((shots[v.shot][4] * rad) / 2) /
                    Math.max(0.74, width / height),
                )) /
                rad,
              53,
              98,
            );
      perspective.fov = clamp(fov / v.zoom, 28, 102);
      perspective.position.copy(v.eye);
      perspective.rotation.order = "YXZ";
      perspective.rotation.set(v.pitch, -v.yaw, 0);
      perspective.setViewOffset(width, height, -offX, -offY, width, height);
      px = (height * 0.5) / Math.tan(perspective.fov * rad * 0.5);
    } else {
      px =
        baseZoom *
        v.zoom *
        (panel ? (mobile ? 0.72 : width < 1100 ? 0.79 : 0.93) : 1);
      let x = (width * 0.5) / px,
        y = (height * 0.5) / px;
      ortho.left = -x;
      ortho.right = x;
      ortho.top = y;
      ortho.bottom = -y;
      ortho.position
        .set(
          Math.sin(v.az) * Math.cos(v.el),
          Math.sin(v.el),
          Math.cos(v.az) * Math.cos(v.el),
        )
        .multiplyScalar(1000)
        .add(v.focus);
      ortho.lookAt(v.focus);
      ortho.setViewOffset(width, height, -offX, -offY, width, height);
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function draw(best = true) {
    look();
    let current = [
      v.level,
      v.details,
      v.mode,
      v.lighting,
      v.room,
      Math.sin(v.az) > 0.22,
      Math.sin(v.az) < -0.22,
      Math.cos(v.az) < -0.22,
      Math.cos(v.az) < 0.1,
    ].join();
    if (dirty || current !== lastLevel) {
      home.update(v.mode, v.az, v.level, v, v.room);
      objects.visible = !v.empty;
      for (let [id, item] of nodes) {
        item.visible =
          v.details || !small.has(get(id)?.type) || id === v.selected;
        for (let child of item.children)
          if (child.name === "Surface details")
            child.visible = v.details && v.mode !== "plan";
      }
      stage.visible = v.mode !== "walk";
      renderer.shadowMap.needsUpdate = true;
      lastLevel = current;
      dirty = false;
    }
    const light = getState().light;
    if (lastLight !== light + v.mode) {
      setLights(light, v.mode);
      lastLight = light + v.mode;
      renderer.shadowMap.needsUpdate = true;
    }
    scene.background =
      v.mode === "walk"
        ? new T.Color(light === "Evening" ? "#465675" : "#ddeaf4")
        : null;
    reflect(v, camera, b, getState().items, best);
    if (best) post(scene, camera, px);
    else renderer.render(scene, camera);
    engine.overlay?.();
  }
  let settle;
  function request(shadow = false, quick = false) {
    dirty = dirty || shadow;
    clearTimeout(settle);
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      frame = null;
      draw(!quick);
    });
    if (quick) settle = setTimeout(() => request(false), 165);
  }
  function cast(x, y) {
    look();
    ray.setFromCamera(
      new T.Vector2((x / width) * 2 - 1, 1 - (2 * y) / height),
      camera,
    );
    return ray.ray;
  }
  function floorAt(x, y, elevation = 0) {
    const r = cast(x, y),
      p = r.intersectPlane(
        new T.Plane(V(0, 1, 0), -elevation),
        new T.Vector3(),
      );
    return p && p.distanceTo(r.origin) < 1900 ? p : null;
  }
  function pick(x, y) {
    if (v.empty) return null;
    cast(x, y);
    let result = ray
      .intersectObjects(
        objects.children.filter((o) => o.visible),
        true,
      )
      .find((h) => !h.object.userData.shadow && h.object.parent.visible);
    if (!result) return null;
    let m = result.object;
    while (!m.userData.id && m.parent) m = m.parent;
    return m.userData.id;
  }
  function project(x, z, y = 0.6) {
    let n = V(x, y, z).project(camera);
    return [((n.x + 1) * width) / 2, ((1 - n.y) * height) / 2];
  }
  function move(mx, mz) {
    const x = v.eye.x,
      z = v.eye.z,
      a = v.yaw;
    const dx = Math.cos(a) * mx + Math.sin(a) * mz,
      dz = Math.sin(a) * mx - Math.cos(a) * mz;
    function open(i, j) {
      if (
        i < 5 ||
        i > b.W - 5 ||
        j > b.L - 6 ||
        j < -getState().dimensions.patio + 5
      )
        return false;
      if (j < 0 && i < b.X(117)) return false;
      if (j > b.Z(334) && i < b.X(155) && i > b.X(87)) return false;
      if (Math.abs(j) < 4 && (i < b.X(161) || i > b.X(198))) return false;
      return home.barriers.every(
        ([l, t, r, bt]) => i < l - 2 || i > r + 2 || j < t - 2 || j > bt + 2,
      );
    }
    const steps = Math.ceil(Math.hypot(dx, dz) / 2);
    for (let i = 0; i < steps; i++) {
      if (open(v.eye.x + dx / steps, v.eye.z)) v.eye.x += dx / steps;
      if (open(v.eye.x, v.eye.z + dz / steps)) v.eye.z += dz / steps;
    }
    request(false, true);
  }
  function collide(o) {
    const [w, d] = extent(o);
    let invalid =
      o.x - w < -0.25 ||
      o.x + w > b.W + 0.25 ||
      o.z + d > b.L + 0.25 ||
      o.z - d < -getState().dimensions.patio ||
      (o.z - d < 0 && o.x - w < b.X(117));
    return (
      invalid ||
      home.barriers.some(
        ([l, t, r, k]) =>
          o.x + w > l + 0.6 &&
          o.x - w < r - 0.6 &&
          o.z + d > t + 0.6 &&
          o.z - d < k - 0.6,
      )
    );
  }
  function pan(dx, dy) {
    const sn = Math.sin(v.az),
      cs = Math.cos(v.az),
      sx = dx / px,
      sy = dy / px / Math.sin(v.el);
    v.focus.x = clamp(v.focus.x - sx * cs - sy * sn, -50, b.W + 50);
    v.focus.z = clamp(v.focus.z + sx * sn - sy * cs, -100, b.L + 50);
  }
  function orbit(dx, dy) {
    if (v.mode === "walk") {
      v.yaw -= dx * 0.005;
      v.pitch = clamp(v.pitch + dy * 0.005, -1.42, 1.38);
    } else {
      v.az -= dx * 0.007;
      v.el = clamp(v.el + dy * 0.006, 0.14, Math.PI * 0.5 - 0.001);
    }
  }
  function zoom(factor, x = width / 2, y = height / 2) {
    if (v.mode === "walk") {
      v.zoom = clamp(v.zoom * factor, 0.77, 2.3);
    } else {
      const p = floorAt(x, y);
      v.zoom = clamp(v.zoom * factor, 0.38, 10);
      const q = floorAt(x, y);
      if (p && q) v.focus.add(p.sub(q));
    }
    request(false, true);
  }
  function mode(name, room = v.room, shot = null) {
    v.shot = shot;
    v.mode = name;
    v.room = room;
    highlight();
    fit();
  }
  function snapshot() {
    draw();
    return canvas.toDataURL("image/png");
  }
  async function exportGLB() {
    let { GLTFExporter } =
      await import("three/addons/exporters/GLTFExporter.js");
    const sceneOut = new T.Scene(),
      g = group(sceneOut);
    g.scale.setScalar(0.0254);
    home.update("orbit", 0, "full", v, v.room);
    const replica = model.clone(true);
    g.add(replica);
    const remove = [];
    replica.traverse((c) => {
      if (
        c.userData.shadow ||
        c.name === "Distant skyline" ||
        c.name === "Ambient shading"
      )
        remove.push(c);
    });
    remove.forEach((c) => c.removeFromParent());
    home.update(v.mode, v.az, v.level, v, v.room);
    const bytes = await new GLTFExporter().parseAsync(sceneOut, {
      binary: true,
      onlyVisible: true,
      maxTextureSize: 1024,
    });
    return new Blob([bytes], { type: "model/gltf-binary" });
  }
  const engine = {
    v,
    barriers: () => home.barriers,
    rebuild,
    request,
    highlight,
    fit,
    resize,
    sync,
    move,
    pan,
    zoom,
    orbit,
    pick,
    floorAt,
    project,
    mode,
    collide,
    roomRect,
    snapshot,
    exportGLB,
    get scale() {
      return px;
    },
    get size() {
      return [width, height];
    },
    get bounds() {
      return b;
    },
  };
  rebuild();
  resize();
  new ResizeObserver(resize).observe(canvas);
  return engine;
}
