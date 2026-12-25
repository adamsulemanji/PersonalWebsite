import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { catalog, rad } from "./data.js";

// One reflection pass even if several mirrors are visible. Keep the fallback
// glass on the actual furniture so it still exports and is pickable in the plan.
export function mirrorPass(scene, renderer) {
  if (!renderer.extensions.has("EXT_color_buffer_float")) return () => {};
  const rect = new T.PlaneGeometry(1, 1),
    r = catalog.arch.w / 2 - 0.8,
    top = catalog.arch.h - catalog.arch.w / 2;
  const arch = new T.Shape();
  arch.moveTo(-r, 0.8);
  arch.lineTo(r, 0.8);
  arch.lineTo(r, top);
  arch.absarc(0, top, r, 0, Math.PI);
  arch.closePath();
  const curve = new T.ShapeGeometry(arch, 36);
  const mirror = new Reflector(rect, {
    color: 0xb5b6b7,
    textureWidth: 1024,
    textureHeight: 1024,
    multisample: 0,
    clipBias: 0.0001,
  });
  mirror.visible = false;
  scene.add(mirror);
  const frustum = new T.Frustum(),
    normal = new T.Vector3(),
    center = new T.Vector3(),
    offset = new T.Vector3();
  const vector = new T.Vector3(),
    sphere = new T.Sphere(),
    matrix = new T.Matrix4();
  return (v, camera, b, items, best) => {
    mirror.visible = false;
    if (v.mode !== "walk" || !best) return;
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    let score = 0;
    function consider(geo, origin, q, scale, mid, radius) {
      center.set(0, mid, 0).applyQuaternion(q).add(origin);
      normal.set(0, 0, 1).applyQuaternion(q);
      vector.subVectors(camera.position, center);
      const value =
        (vector.dot(normal) * radius) / Math.pow(vector.length() + 1, 2);
      if (
        value <= score ||
        vector.length() > 210 ||
        !frustum.intersectsSphere(sphere.set(center, radius))
      )
        return;
      score = value;
      mirror.visible = true;
      mirror.geometry = geo;
      mirror.position.copy(origin);
      mirror.quaternion.copy(q);
      mirror.scale.copy(scale);
    }
    if (v.eye.z > b.Z(242) && v.eye.x < b.X(101)) {
      const w = b.X(77.75) - b.X(42.25);
      consider(
        rect,
        new T.Vector3(b.X(60), 60, b.Z(345.96)),
        new T.Quaternion(0, 1, 0, 0),
        new T.Vector3(w, 37.5, 1),
        0,
        26,
      );
    }
    if (v.empty) return;
    for (let o of items) {
      if (!["arch", "mirror"].includes(o.type)) continue;
      const a = catalog[o.type],
        arched = o.type === "arch",
        sx = o.w / a.w,
        sy = o.h / a.h,
        sz = o.d / a.d;
      const yaw = new T.Quaternion().setFromAxisAngle(
        new T.Vector3(0, 1, 0),
        o.angle * rad,
      );
      const tilt = Math.atan2(-0.046 * sz, sy);
      const q = yaw
        .clone()
        .multiply(
          new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), tilt),
        );
      const height = arched ? 0 : a.h / 2,
        depth = arched ? 0.74 : 0.8;
      const origin = new T.Vector3(o.x, o.y, o.z).add(
        offset
          .set(
            0,
            (height * Math.cos(0.046) + depth * Math.sin(0.046)) * sy,
            (1.4 + depth * Math.cos(0.046) - height * Math.sin(0.046)) * sz,
          )
          .applyQuaternion(yaw),
      );
      const ratio = Math.hypot(Math.cos(0.046) * sy, Math.sin(0.046) * sz);
      consider(
        arched ? curve : rect,
        origin,
        q,
        new T.Vector3(
          arched ? sx : (a.w - 1.6) * sx,
          arched ? ratio : (a.h - 1.7) * ratio,
          1,
        ),
        arched ? o.h * 0.5 : 0,
        Math.hypot(o.w, o.h) * 0.5,
      );
    }
  };
}
