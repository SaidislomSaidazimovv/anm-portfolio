// The room around the desk: wall, wooden desk top, monitor, keyboard, PC, lamp, books, plant, posters.
// Everything here is scenery. One unit is one centimetre; the desk top is y = 0 and the wall is at the back (-z).
// Books, plant, notebook, glasses, postcards, wood and plaster are CC0 models and textures from
// polyhaven.com; the PC, monitor, mouse, lamp and pencils are CC BY models from Sketchfab (see README).
// The lamp is a real light with a switch; for the room's main light the things here only have soft painted shadows.
export function buildRoom(kit, tex, keys, models) {
  const { Group, Mesh, Geometry, Attr, Box, Lathe, Tube, Curve, Plane, Ring, Color, V2, V3, Matrix, Euler, Quat, Standard, Physical, Basic, rounded, canvas, Spot, Point } = kit;
  const root = new Group(),
    back = new Group(); // what stands against the wall; it moves back on tall screens
  root.add(back);

  // --- pieces that share a material are merged into one mesh
  const bins = new Map();
  const M = new Matrix(), P = new V3(), Q = new Quat(), S = new V3(1, 1, 1), E = new Euler(), C = new Color();
  const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new Matrix().compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, "YXZ")), S);
  let frame = new Matrix(); // the object being built
  function put(where, bin, geo, color, m = new Matrix()) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(M.multiplyMatrices(frame, m));
    const key = where.uuid + bin;
    bins.has(key) || bins.set(key, { where, bin, list: [] });
    bins.get(key).list.push({ g, c: C.set(color).toArray() });
  }
  const mats = {
    matte: new Standard({ vertexColors: true, roughness: 0.72, envMapIntensity: 1.5 }),
    gloss: new Standard({ vertexColors: true, roughness: 0.32, envMapIntensity: 1.6 }),
    metal: new Standard({ vertexColors: true, roughness: 0.3, metalness: 1, envMapIntensity: 1.8 }),
    light: new Basic({ vertexColors: true }),
  };
  function finish() {
    for (const { where, bin, list } of bins.values()) {
      const n = list.reduce((s, { g }) => s + g.attributes.position.count, 0);
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
      let o = 0;
      for (const { g, c } of list) {
        pos.set(g.attributes.position.array, o * 3);
        nor.set(g.attributes.normal.array, o * 3);
        for (let i = 0; i < g.attributes.position.count; i++) col.set(c, (o + i) * 3);
        o += g.attributes.position.count;
      }
      const g = new Geometry();
      g.setAttribute("position", new Attr(pos, 3));
      g.setAttribute("normal", new Attr(nor, 3));
      g.setAttribute("color", new Attr(col, 3));
      const mesh = new Mesh(g, mats[bin]);
      mesh.receiveShadow = bin !== "light";
      where.add(mesh);
      bin === "gloss" && lampBlocks.push(mesh); // the keyboard and the cup
    }
  }
  const box = (w, h, d) => new Box(w, h, d);
  const slab = (w, d, h, r, bevel = 0.12) => rounded(w, d, h, r, bevel, 5); // lies flat, bottom at y = 0
  const spin = (points, n = 40) => new Lathe(points.map(([x, y]) => new V2(x, y)), n);
  const tube = (points, r, n = 40) => new Tube(new Curve(points.map((p) => new V3(...p))), n, r, 10, false);
  // a flat picture that faces +z; uv = [u0, v0, u1, v1]
  function picture(where, mat, w, h, m, uv) {
    const g = new Plane(w, h);
    if (uv) for (let i = 0; i < 4; i++) g.attributes.uv.setXY(i, i % 2 ? uv[2] : uv[0], i < 2 ? uv[3] : uv[1]);
    g.applyMatrix4(M.multiplyMatrices(frame, m));
    const mesh = new Mesh(g, mat);
    mesh.receiveShadow = true;
    where.add(mesh);
    return mesh;
  }
  // soft painted shadow on the desk
  const blob = (() => {
    const { c, g, t } = canvas(128, 128);
    const r = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    r.addColorStop(0, "rgba(0,0,0,.8)"), r.addColorStop(0.55, "rgba(0,0,0,.42)"), r.addColorStop(1, "rgba(0,0,0,0)");
    (g.fillStyle = r), g.fillRect(0, 0, 128, 128);
    return new Basic({ map: t, transparent: true, depthWrite: false });
  })();
  const shade = (where, x, z, w, d, ry = 0, y = 0.03) => {
    frame = new Matrix();
    const s = picture(where, blob, w, d, at(x, y, z, -Math.PI / 2, ry));
    (s.renderOrder = 2), (s.receiveShadow = false);
  };
  const glow = (color, stops) => {
    const { g, t } = canvas(128, 128);
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [o, a] of stops) r.addColorStop(o, `rgba(${color},${a})`);
    (g.fillStyle = r), g.fillRect(0, 0, 128, 128);
    return new Basic({ map: t, transparent: true, depthWrite: false, blending: 2 });
  };

  // --- wall, desk, floor
  const plaster = tex("room_wall.webp");
  plaster.wrapS = plaster.wrapT = kit.repeat;
  const wall = picture(back, new Basic({ map: plaster, color: "#3d4756" }), 1000, 200, at(0, 25, -50), [0, 0, 6.5, 1.3]);
  wall.receiveShadow = false;
  // light on the wall from the strip behind the monitor (the lamp's and the PC's are worked out below)
  for (const [c, a, x, y, w, h] of [["58,132,255", 0.62, -4, 30, 150, 100]]) {
    const g = picture(back, glow(c, [[0, a], [0.3, a * 0.62], [0.65, a * 0.16], [1, 0]]), w, h, at(x, y, -49.8 + w / 2000));
    (g.receiveShadow = false), (g.renderOrder = 1);
  }
  put(back, "matte", box(1000, 7, 1.2), "#1a212c", at(0, -71, -49.4));
  const wood = tex("room_wood.webp");
  wood.wrapS = wood.wrapT = kit.repeat;
  const woodMat = new Standard({ map: wood, bumpMap: wood, bumpScale: 0.5, color: "#8b7a6d", roughness: 0.5, envMapIntensity: 1.1 });
  const plank = (g, w, d) => {
    const p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 90, (p.getZ(i) + p.getY(i)) / 90);
    return g;
  };
  const top = new Mesh(plank(rounded(196, 160, 3.6, 1.2, 0.35, 4), 196, 160), woodMat);
  top.position.y = -3.95;
  top.receiveShadow = true;
  root.add(top);
  for (const x of [-88, 88]) for (const z of [-68, 22]) put(root, "gloss", box(6, 71, 6), "#15181d", at(x, -39.5, z));
  const floor = new Mesh(new Plane(900, 700).rotateX(-Math.PI / 2), new Basic({ color: "#0b0d11" }));
  floor.position.set(0, -75, 200);
  root.add(floor);

  const lampBlocks = [];
  // --- monitor
  const MONITOR = at(-4, 0, -41);
  shade(back, -4, -38, 50, 24);

  // --- keyboard and mouse
  const kw = 33.6 / 16, K = { x: -5, z: -24 };
  frame = at(K.x, 0, K.z);
  put(back, "gloss", slab(35.4, 12.4, 1.5, 1, 0.2), "#1d2530");
  frame = at(K.x, 1.5, K.z, 0.045);
  {
    const p = [], n = [], u = [], q = new V3(), r = new V3();
    for (const [x, j, w] of keys) {
      const x0 = -16.8 + x * kw + 0.07, x1 = x0 + w * kw - 0.14, z0 = -5.25 + j * kw + 0.07, z1 = z0 + kw - 0.14, h = 1.05 + (j === 0 ? 0.12 : j === 4 ? 0.05 : 0), i = 0.24;
      const a = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], b = [[x0 + i, h, z0 + 0.12], [x1 - i, h, z0 + 0.12], [x1 - i, h - 0.08, z1 - i], [x0 + i, h - 0.08, z1 - i]];
      const mid = [(x + w / 2) / 16, 1 - (j + 0.12) / 5], uv = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([X, Z]) => [(X + 16.8) / 33.6, 1 - (Z + 5.25) / (5 * kw)]);
      const quad = (A, B, D, F, t) => {
        q.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]).cross(r.set(D[0] - A[0], D[1] - A[1], D[2] - A[2])).normalize();
        [A, B, D, A, D, F].forEach((v, k) => (p.push(...v), n.push(q.x, q.y, q.z), u.push(...(t ? t[[0, 1, 2, 0, 2, 3][k]] : mid))));
      };
      quad(b[3], b[2], b[1], b[0], [uv[3], uv[2], uv[1], uv[0]]);
      for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; quad(a[l], a[k], b[k], b[l]); }
    }
    const g = new Geometry();
    g.setAttribute("position", new Attr(new Float32Array(p), 3)), g.setAttribute("normal", new Attr(new Float32Array(n), 3)), g.setAttribute("uv", new Attr(new Float32Array(u), 2));
    g.applyMatrix4(frame);
    const caps = new Mesh(g, new Standard({ map: tex("room_keys.webp"), roughness: 0.6, envMapIntensity: 1.3 }));
    caps.receiveShadow = true;
    lampBlocks.push(caps);
    back.add(caps);
  }
  shade(back, K.x, K.z, 41, 17);
  const MOUSE = at(23, 0, -23.5, 0, 0.12);
  shade(back, 23, -23.5, 10, 15);

  // How light sources [x, y, z, direction, candela] that shine like a flat panel light up the wall. The picture holds
  // the pattern, the material's colour its strength, so it can be dimmed or recoloured without working it out again.
  function onWall(cx, w, h, from, tint) {
    const W = 64, H = 40, { g, t } = canvas(W, H), img = g.createImageData(W, H), e = new Float32Array(W * H);
    let top = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const X = cx - w / 2 + ((i + 0.5) / W) * w, Y = h - ((j + 0.5) / H) * h;
      let s = 0;
      for (const [x, y, z, nx, ny, nz, f] of from) {
        const dx = X - x, dy = Y - y, dz = -50 - z, rr = dx * dx + dy * dy + dz * dz, out = dx * nx + dy * ny + dz * nz;
        out > 0 && (s += (f * out * -dz) / (rr * rr));
      }
      top = Math.max(top, (e[j * W + i] = s * Math.min(1, i / 9, (W - 1 - i) / 9, j / 9)));
    }
    for (let i = 0; i < e.length; i++) {
      const v = e[i] / top, s = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
      img.data.set([s * 255, s * 255, s * 255, 255], i * 4);
    }
    g.putImageData(img, 0, 0), (t.needsUpdate = true);
    const mat = new Basic({ map: t, transparent: true, depthWrite: false, blending: 2 });
    // wall colour x light / pi, as the wall itself is drawn as if it had an even light of pi on it
    mat.userData.full = new Color("#3d4756").multiply(tint).multiplyScalar(top / Math.PI);
    frame = new Matrix();
    const p = picture(back, mat, w, h, at(cx, h / 2, -49.85));
    (p.receiveShadow = false), (p.renderOrder = 1);
    return mat;
  }
  // --- lamp: stands by the wall, its shade hangs over the desk
  // Its light is worked out from the model: a round frosted bulb (radius 4.2) sits 4.5 behind the 6.4 wide opening of the
  // shade, which points 37 degrees forward. Seen from 22 degrees off its axis the shade starts to hide the bulb, and from
  // 87 degrees it hides all of it. Brightness falls with the square of the distance (candela, in centimetres).
  const LAMP = at(44, 0, -40, 0, -0.5);
  const BULB = { r: 4.2, back: 4.5, tilt: (37 * Math.PI) / 180, power: 14000, tint: new Color("#ffd2a1"), full: 22.4, none: 87.4 };
  shade(back, 44, -40, 21, 21);
  const axis = new V3(0, -Math.cos(BULB.tilt), Math.sin(BULB.tilt)),
    bulbAt = new V3(0, 21.98, 14.43).addScaledVector(axis, -BULB.back),
    rad = (d) => (d * Math.PI) / 180;
  const beam = new Spot(BULB.tint, BULB.power, 0, rad(BULB.none), 1 - BULB.full / BULB.none, 2);
  beam.position.copy(bulbAt).applyMatrix4(LAMP);
  beam.target.position.copy(bulbAt).add(axis).applyMatrix4(LAMP);
  beam.castShadow = true;
  beam.shadow.radius = BULB.r; // how wide the source is decides how soft its shadows are
  back.add(beam, beam.target);
  // The lit part of the desk sends light back up. Each patch of the desk is a small dim light for the wall behind it.
  const pool = { x: 0, z: 0, flux: 0 };
  const bounce = (() => {
    const from = beam.position, way = axis.clone().transformDirection(LAMP), patches = [], cell = 4, white = 0.22;
    const c0 = Math.cos(rad(BULB.none)), c1 = Math.cos(rad(BULB.full));
    for (let x = -30; x < 98; x += cell) for (let z = -48; z < 44; z += cell) {
      const dx = x - from.x, dz = z - from.z, rr = dx * dx + dz * dz + from.y * from.y, r = Math.sqrt(rr);
      const t = Math.min(1, Math.max(0, ((dx * way.x - from.y * way.y + dz * way.z) / r - c0) / (c1 - c0)));
      const f = ((t * t * (3 - 2 * t) * BULB.power * from.y) / r / rr) * white * cell * cell; // light leaving this patch
      patches.push([x, z, f]), (pool.flux += f), (pool.x += x * f), (pool.z += z * f);
    }
    (pool.x /= pool.flux), (pool.z /= pool.flux);
    return onWall(40, 150, 90, patches.map(([x, z, f]) => [x, 0, z, 0, 1, 0, f / Math.PI]), BULB.tint);
  })();
  // ...and for the things around it, one soft light from under the lit spot (it can't touch the desk itself)
  const fill = new Point(BULB.tint, 0, 90, 2);
  fill.position.set(pool.x, -7, pool.z);
  back.add(fill);
  const lampLook = { glass: null, inside: null, rocker: null, hit: null };
  let lampOn = true, power = 1, stroke = 1;
  function lampLight() {
    beam.intensity = BULB.power * power;
    kit.adapt(power); // eyes get used to the extra light
    fill.intensity = (pool.flux / Math.PI) * 0.5 * power;
    bounce.color.copy(bounce.userData.full).multiplyScalar(power);
    if (!lampLook.glass) return;
    lampLook.glass.emissiveIntensity = 3.4 * power;
    lampLook.inside.color.copy(BULB.tint).multiplyScalar(power);
    lampLook.rocker.rotation.x = 0.68 * stroke; // the pressed end lies flat: O when off, I when on
  }
  lampLight();
  // cuts a model into the triangles that pass a test and the rest
  function split(geo, test) {
    const ix = geo.index.array, p = geo.attributes.position, yes = [], no = [], a = new V3(), b = new V3(), c = new V3();
    for (let i = 0; i < ix.length; i += 3) {
      a.fromBufferAttribute(p, ix[i]), b.fromBufferAttribute(p, ix[i + 1]), c.fromBufferAttribute(p, ix[i + 2]);
      (test(a, b, c) ? yes : no).push(ix[i], ix[i + 1], ix[i + 2]);
    }
    return [yes, no].map((list) => {
      const g = new Geometry();
      for (const k of ["position", "normal", "uv"]) g.setAttribute(k, geo.attributes[k]);
      return g.setIndex(list), g.toNonIndexed();
    });
  }
  function buildLamp(geo, mat, add) {
    const inBox = (v) => Math.abs(v.x) < 0.5 && v.y > 2.9 && v.y < 4.32 && v.z > 4.24 && v.z < 6.157;
    let rocker, glass, inside, body;
    [rocker, body] = split(geo, (a, b, c) => inBox(a) && inBox(b) && inBox(c));
    const e1 = new V3(), e2 = new V3(), m = new V3(), n = new V3();
    const face = (a, b, c) => (n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize(), m.copy(a).add(b).add(c).divideScalar(3).sub(bulbAt));
    const index = (g) => g.setIndex([...Array(g.attributes.position.count).keys()]);
    [glass, body] = split(index(body), (a, b, c) => [a, b, c].every((v) => Math.abs(v.distanceTo(bulbAt) - BULB.r) < 0.4) && (face(a, b, c), n.dot(m) > 0.75 * m.length()));
    [inside] = split(index(body), (a, b, c) => (face(a, b, c), m.dot(axis) < BULB.back + 0.2 && m.dot(axis) > -7 && m.length() < 9 && n.dot(m) < -0.05 * m.length()));
    add(body, mat, back, LAMP);
    const glassMat = mat.clone();
    (glassMat.color = new Color("#e9e4da")), (glassMat.map = null), (glassMat.roughness = 0.35), (glassMat.metalness = 0), (glassMat.metalnessMap = glassMat.roughnessMap = null);
    glassMat.emissive = BULB.tint.clone();
    add(glass, glassMat, back, LAMP);
    // the white inside of the shade, lit by the bulb in front of it
    const p = inside.attributes.position, q = inside.attributes.normal, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      m.fromBufferAttribute(p, i).sub(bulbAt), n.fromBufferAttribute(q, i);
      const r = Math.max(BULB.r, m.length()), E = (BULB.power / (r * r)) * (0.35 + 0.65 * Math.max(0, -n.dot(m) / m.length()));
      col.fill(1.5 * (1 - Math.exp(-E / 300)), i * 3, i * 3 + 3);
    }
    inside.setAttribute("color", new Attr(col, 3));
    lampLook.inside = new Basic({ vertexColors: true, map: mat.map, transparent: true, blending: 2, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    add(inside, lampLook.inside, back, LAMP).renderOrder = 3;
    // the switch rocks about the line where its two halves meet
    const holder = new Group(), pivot = new Group();
    holder.applyMatrix4(LAMP), back.add(holder), holder.add(pivot);
    pivot.position.set(0, 3.735, 5.16);
    add(rocker, mat, pivot, at(0, -3.735, -5.16));
    lampLook.rocker = pivot;
    lampLook.glass = glassMat;
    // a bigger invisible piece over the switch, so a finger can hit it
    const hit = add(new Box(4.4, 2.6, 5), new Basic({ visible: false }), back, new Matrix().multiplyMatrices(LAMP, at(0, 4.2, 5.2)));
    (hit.userData.target = "lamp"), (lampLook.hit = hit);
    lampLight();
  }

  // --- the PC, turned so that its glass side and its three front fans both look at the chair
  const PC = at(-72, 0, -32, 0, 1.25);
  shade(back, -72, -32, 28, 54, 1.25);
  frame = PC;
  picture(back, new Physical({ color: "#0c1a2c", transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0, envMapIntensity: 2, depthWrite: false }), 37.6, 38.6, at(-9.72, 21.9, -1.6, 0, -Math.PI / 2)).receiveShadow = false;
  // The case lights: every fan is a glowing disc, and its light is a real one. The colour travels slowly up the case, and
  // the lights below take the colour that their fans have at that moment. Three fans look forward, the glass side lets
  // the inner ones out, the top ones shine up at the wall. Strength in candela, in centimetres, like the lamp.
  const LED = { front: 1900, side: 1000, up: 900, wave: 0.011, spread: 0.3, turn: 26 };
  const hue = { value: 0 };
  const led = (y, out) => {
    // the mean colour of a fan at height y: its hues run over `spread`, and its middle is white
    out.setRGB(0, 0, 0);
    for (let i = 0; i < 6; i++) C.setHSL((hue.value + y * LED.wave + ((i + 0.5) / 6) * LED.spread) % 1, 1, 0.5), out.add(C);
    return out.multiplyScalar(0.92 / 6).addScalar(0.08);
  };
  const spotFrom = (power, reach, x, y, z, dx, dy, dz, size) => {
    const s = new Spot("#fff", power, reach, Math.PI / 2, 1, 2);
    s.position.set(x, y, z).applyMatrix4(PC), s.target.position.set(x + dx, y + dy, z + dz).applyMatrix4(PC);
    if (size) (s.castShadow = true), (s.shadow.radius = size), s.shadow.mapSize.setScalar(512);
    back.add(s, s.target);
    return s;
  };
  const caseLights = [
    { light: spotFrom(LED.front, 80, -0.24, 17, 19.2, 0, 0, 1, 7), y: 17 },
    { light: spotFrom(LED.side, 80, -11, 20, -2, -1, 0, 0, 9), y: 16 },
    { light: spotFrom(LED.up, 70, -1.8, 42.5, 0, 0, 1, 0), y: 40 },
  ];
  const caseWall = (() => {
    const from = [[-1.83, 41.5, 10.26, 0, 1, 0, LED.up / 3], [-1.83, 41.5, -11.96, 0, 1, 0, LED.up / 3], [-1.83, 41.5, -0.68, 0, 1, 0, LED.up / 3], [-2.97, 31.88, -20, 0, 0, -1, LED.front / 3]];
    return onWall(-72, 150, 100, from.map(([x, y, z, a, b, c, f]) => { const p = new V3(x, y, z).applyMatrix4(PC), n = new V3(a, b, c).transformDirection(PC); return [p.x, p.y, p.z, n.x, n.y, n.z, f]; }), new Color("#fff"));
  })();
  const tone = new Color();
  for (const { light } of caseLights) light.userData.glow = true;
  function caseGlow() {
    for (const { light, y } of caseLights) led(y, light.color);
    caseWall.color.copy(caseWall.userData.full).multiply(led(38, tone));
  }
  caseGlow();
  // the spinning part of each fan: [x, y, z, axis]
  const FANS = [[-0.24, 7.96, 17.83, "z"], [-0.24, 19.79, 17.83, "z"], [-0.24, 31.36, 17.83, "z"], [-2.97, 31.88, -18.14, "z"], [-1.83, 39.3, 10.26, "y"], [-1.83, 39.3, -11.96, "y"], [-1.83, 39.3, -0.68, "y"], [-0.42, 11.68, 8.63, "y"], [-0.42, 11.68, -2.93, "y"], [-0.42, 11.68, -14.49, "y"], [7.34, 26.7, 8.44, "x"], [7.34, 15.37, 8.44, "x"]];
  const FILE = [3, 4, 5, 2, 0, 1, 11, 6, 7, 8, 9, 10]; // the matching meshes in the model file
  const rotors = [];
  const blades = () => {
    const pos = [], idx = [];
    for (let i = 0; i < 9; i++) {
      const o = pos.length / 3;
      for (let a = 0; a <= 6; a++) for (let b = 0; b <= 3; b++) {
        const r = 1.35 + (a / 6) * 3.1, t = (b / 3 - 0.5) * (0.42 + a * 0.012) + (a / 6) * 0.6 + (i * Math.PI * 2) / 9;
        pos.push(Math.cos(t) * r, Math.sin(t) * r, 0.42 - (b / 3 - 0.5) * 0.6);
      }
      for (let a = 0; a < 6; a++) for (let b = 0; b < 3; b++) { const k = o + a * 4 + b; idx.push(k, k + 4, k + 1, k + 1, k + 4, k + 5); }
    }
    const g = new Geometry();
    g.setAttribute("position", new Attr(new Float32Array(pos), 3)), g.setIndex(idx), g.computeVertexNormals();
    return g;
  };

  frame = new Matrix();
  const NOTEBOOK = at(-56, 0.2, 10, 0, 0.32);
  // --- a few lines in the notebook, written with the same pen as the notes on the folder
  {
    const { c, g, t } = canvas(832, 1152), ink = "#24365f";
    const note = picture(root, new Basic({ map: t, transparent: true, depthWrite: false }), 13, 18, new Matrix().multiplyMatrices(NOTEBOOK, at(7.1, 1.45, 0.05, -Math.PI / 2)));
    (note.receiveShadow = false), (note.renderOrder = 2);
    kit.fonts.then(() => {
      const line = (...p) => { g.beginPath(), g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(...p.slice(i, i + 4)); g.stroke(); };
      (g.fillStyle = g.strokeStyle = ink), (g.lineCap = g.lineJoin = "round"), (g.lineWidth = 6);
      (g.font = `128px ${kit.hand}`), g.fillText("today", 96, 170), line(92, 200, 250, 184, 372, 202);
      g.font = `84px ${kit.hand}`;
      [["coffee first", 1], ["fix that one bug", 1], ["write some code", 1], ["learn something new", 0], ["ship it!", 0], ["get some sleep", 0]].forEach(([text, done], i) => {
        const y = 340 + i * 112 + (i % 2) * 5, x = 100 + (i % 3) * 4;
        g.lineWidth = 5, line(x, y - 46, x + 24, y - 50, x + 48, y - 46, x + 51, y - 22, x + 47, y + 3, x + 22, y + 5, x + 1, y + 1, x - 3, y - 22, x + 1, y - 48);
        g.fillText(text, x + 86, y);
        if (done) (g.lineWidth = 8), line(x + 8, y - 26, x + 16, y - 14, x + 23, y - 6, x + 38, y - 40, x + 72, y - 66);
      });
      (g.font = `72px ${kit.hand}`), g.fillText("small steps, every day", 150, 1080);
      t.needsUpdate = true;
    });
  }

  // --- cup for the pencils
  const CUP = at(52, 0, -17);
  frame = CUP;
  put(root, "gloss", spin([[0, 0.02], [4.2, 0.02], [4.2, 0.4], [4.2, 5], [4.2, 9.4], [4.2, 9.7], [4.08, 9.86], [3.9, 9.86], [3.82, 9.7], [3.8, 9.5], [3.77, 1.2], [3.75, 0.7], [3.6, 0.45], [0, 0.45]], 72), "#2a4163");
  frame = new Matrix();

  // --- soft shadows under the ready-made things
  shade(back, 71, -39, 34, 24);
  shade(root, 50, 6, 26, 32, -0.3);
  shade(root, -56, 10, 44, 28, 0.32);
  shade(root, -86, -3, 25, 25);
  shade(root, 52, -17, 14, 14);
  finish();

  // --- the ready-made models: [name, picture, parent, matrix, look]
  const shelf = [];
  let bx = 57;
  for (const [i, w] of [[0, 4.3], [1, 3.5], [2, 2.3], [3, 4.1], [4, 4.1], [5, 4.3]]) (bx += w / 2), shelf.push(["book" + i, "books", back, at(bx, 0, -40, 0, 0, 0)]), (bx += w / 2 + 0.1);
  shelf.push(["book6", "books", back, at(bx + 6.2, 0.35, -40, 0, 0, 0.2)]);
  const pile = at(50, 0, 6, 0, -0.3), flat = (y, turn) => new Matrix().multiplyMatrices(pile, new Matrix().multiplyMatrices(at(0, y, 0, 0, turn), at(-11.3, 0, 0, 0, 0, -Math.PI / 2)));
  const list = [
    ["lamp", "lamp", back, LAMP, { arm: 1, side: 2 }],
    ["pc", "pc", back, PC, { arm: 1, side: 2 }],
    ["pencils", "pencils", root, CUP],
    ["plant", "plant", root, at(-86, 0, -3, 0, 0.6)],
    ["notebook", "notebook", root, NOTEBOOK],
    ["glasses", "glasses", root, new Matrix().multiplyMatrices(pile, at(0, 12.73, 7.4, -0.026, -0.1)), { arm: 1 }],
    ["cards", "cards", back, at(-70, 50, -71.7)],
    ...shelf,
    ["book8", "books", root, flat(1.25, 0)],
    ["book7", "books", root, flat(2.5 + 1.8, 0.16)],
    ["book9", "books", root, flat(6.2 + 2.1, -0.1)],
  ];
  const skin = new Map();
  const material = (pic, { arm, side } = {}) => {
    if (skin.has(pic)) return skin.get(pic);
    const t = (n) => ((n = tex(n)), (n.wrapS = n.wrapT = kit.repeat), n), map = t(`room_${pic}.webp`), o = { map, roughness: 0.62, envMapIntensity: 1.6 };
    if (arm) (o.roughnessMap = o.metalnessMap = t(`room_${pic}_arm.webp`)), (o.metalnessMap.colorSpace = ""), (o.roughness = o.metalness = 1);
    if (side) o.side = side;
    const m = new Standard(o);
    skin.set(pic, m);
    return m;
  };
  for (const [, pic, , , look] of list) material(pic, look); // ask for the pictures at once
  const plain = (color, roughness, metalness = 0) => new Standard({ color, roughness, metalness, envMapIntensity: 1.6 });
  const pcLit = new Basic({ map: tex("room_pc.webp"), side: 2 });
  // the glowing parts keep their brightness and white spots, only the hue follows the case's colour
  pcLit.onBeforeCompile = (sh) => {
    sh.uniforms.caseHue = hue;
    sh.vertexShader = sh.vertexShader.replace("void main() {", "varying float caseY;\nvoid main() {\n  caseY = (modelMatrix * vec4(position, 1.0)).y;");
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying float caseY;\nuniform float caseHue;\nvoid main() {").replace("#include <map_fragment>", `#include <map_fragment>
      {
        vec3 c = diffuseColor.rgb;
        float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), d = hi - lo;
        if (d > 0.004) {
          float h = hi == c.r ? (c.g - c.b) / d : hi == c.g ? 2.0 + (c.b - c.r) / d : 4.0 + (c.r - c.g) / d;
          h = abs(fract(h / 6.0) * 2.0 - 1.0); // there and back, so no seam
          h = caseHue + caseY * ${LED.wave.toFixed(4)} + h * ${LED.spread.toFixed(2)};
          diffuseColor.rgb = lo + d * clamp(abs(fract(h + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
        }
      }`);
  };
  // The desktop is a picture with clear places where the wallpaper film shows. Both are mixed here, on the graphics card.
  const screenMat = new Basic({ map: kit.screen, toneMapped: false, fog: false });
  screenMat.onBeforeCompile = (sh) => {
    sh.uniforms.film = kit.film;
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "uniform sampler2D film;\nvoid main() {").replace("#include <map_fragment>", `
      vec4 ui = texture2D(map, vMapUv);
      vec3 shown = ui.rgb + texture2D(film, vec2(vMapUv.x, 1.0 - vMapUv.y)).rgb * (1.0 - ui.a);
      diffuseColor.rgb = mix(pow(shown * 0.9478672986 + 0.0521327014, vec3(2.4)), shown * 0.0773993808, vec3(lessThanEqual(shown, vec3(0.04045))));`);
  };
  const grille = new Standard({ color: "#101317", roughness: 0.6, alphaMap: tex("room_pc_top.webp"), transparent: true, depthWrite: false, side: 2 });
  grille.alphaMap.colorSpace = "";
  models((get) => {
    const add = (name, mat, where, m) => {
      const mesh = new Mesh(typeof name === "string" ? get(name) : name, mat);
      mesh.receiveShadow = !mat.isMeshBasicMaterial;
      m && mesh.applyMatrix4(m);
      where.add(mesh);
      return mesh;
    };
    // these stand in the lamp's way
    const blocks = (mesh) => ((mesh.castShadow = mesh.userData.lampOnly = true), mesh);
    for (const [name, pic, where, m, look] of list)
      if (name === "lamp") buildLamp(get(name), material(pic, look), add);
      else { const mesh = add(name, material(pic, look), where, m); /^book|pencils|glasses|plant|notebook/.test(name) && blocks(mesh); }
    lampBlocks.forEach(blocks);
    blocks(add("mouse", plain("#dfe5ec", 0.42), back, MOUSE));
    add("mouse_dark", plain("#39424e", 0.5), back, MOUSE);
    blocks(add("monitor", plain("#15181c", 0.45, 0.2), back, MONITOR));
    blocks(add("monitor_stand", plain("#3a4048", 0.35, 0.7), back, MONITOR));
    {
      // the picture runs edge to edge along the curve of the glass
      const g = get("screen"), p = g.attributes.position, u = g.attributes.uv;
      g.computeBoundingBox();
      const { min, max } = g.boundingBox;
      let a = 1, b = 0;
      for (let i = 0; i < u.count; i++) (a = Math.min(a, u.getX(i))), (b = Math.max(b, u.getX(i)));
      for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - a) / (b - a), (p.getY(i) - min.y) / (max.y - min.y));
      screen = add(g, screenMat, back, MONITOR);
      screen.userData.target = "pc";
    }
    add("pc_lit", pcLit, back, PC);
    add("pc_cables", plain("#15181d", 0.5), back, PC);
    frame = PC;
    picture(back, grille, 14.49, 26.01, at(-1.17, 42.06, -4.1, -Math.PI / 2));
    const blade = blades(), bladeMat = new Standard({ color: "#0b0e14", roughness: 0.35, transparent: true, opacity: 0.62, side: 2, envMapIntensity: 1.6 });
    FANS.forEach(([x, y, z, axis], i) => {
      const hub = new Group();
      hub.applyMatrix4(at(x, y, z)), hub.applyMatrix4(PC);
      const rotor = new Group();
      back.add(hub), hub.add(rotor);
      add("pcfan" + FILE[i], pcLit, rotor);
      if (axis !== "x") add(blade, bladeMat, rotor, axis === "y" ? at(0, 0, 0, -Math.PI / 2) : i === 3 ? at(0, 0, 0, 0, Math.PI) : null);
      rotor.traverse((o) => ((o.userData.turns = true), (o.castShadow = false)));
      rotors.push({ rotor, axis, speed: axis === "z" ? 3.4 : 4.1 });
    });
  });

  let screen;
  const eye = new V3();
  let turn = 0, wait = 0, pace = 16, glowed = 0;
  return {
    root,
    hits: () => (back.visible ? [lampLook.hit, screen].filter(Boolean) : []), // what can be clicked
    screen: {
      get mesh() { return screen; },
      get shown() { return !!screen && back.visible; },
      at: (v) => v.set(-4, 28.4, -39.6 + back.position.z),
      // where a point of the picture is in the room (for tests)
      spot(x, y) {
        const p = screen.geometry.attributes.position, u = screen.geometry.attributes.uv, v = new V3();
        let best = 9, X = 0, Z = 0;
        for (let i = 0; i < p.count; i++) { const d = Math.abs(u.getX(i) - x); d < best && ((best = d), (X = p.getX(i)), (Z = p.getZ(i))); }
        screen.geometry.computeBoundingBox();
        const { min, max } = screen.geometry.boundingBox;
        return v.set(best < 0.004 ? X : min.x + (max.x - min.x) * x, max.y - (max.y - min.y) * y, Z).applyMatrix4(screen.matrixWorld);
      },
    },
    lamp: {
      get on() { return lampOn; },
      get hit() { return lampLook.hit; },
      // the switch goes over first, then the bulb follows; it cools down slower than it lights up
      toggle(tween) {
        lampOn = !lampOn;
        const to = lampOn ? 1 : 0, s0 = stroke, p0 = power;
        const still = () => to === (lampOn ? 1 : 0);
        tween(0.13, (e) => still() && ((stroke = s0 + (to - s0) * e), lampLight()), (e) => e * e);
        tween(to ? 0.26 : 0.36, (e) => still() && ((power = p0 + (to - p0) * e), lampLight()), (e) => { e = Math.max(0, (e - 0.3) / 0.7); return to ? e * e : 1 - (1 - e) ** 2; });
        return lampOn;
      },
    },
    // Turns the fans and lets the case's colour travel, thirty times a second and less often on a computer that is slow to
    // draw. Only while the case is in view: seen from above the desk is a still picture, and nothing has to be drawn again.
    spin(dt, camera) {
      pace += (dt * 1000 - pace) * 0.08;
      wait += dt;
      const gap = pace > 24 ? (pace * 4) / 1000 : 0.03;
      if (!rotors.length || !back.visible || wait < gap) return;
      eye.setFromMatrixPosition(rotors[1].rotor.matrixWorld).project(camera);
      const seen = Math.abs(eye.x) < 1.3 && Math.abs(eye.y) < 1.5 && eye.z < 1;
      if (!seen) return;
      const step = Math.min(wait, 0.5);
      hue.value = (hue.value + step / LED.turn) % 1;
      // the light on the room has a new colour a few times a second: that has the whole room drawn again, and it goes round slowly
      glowed += step;
      if (glowed > (pace > 24 ? 0.8 : 0.3)) caseGlow(), (glowed = 0);
      turn += Math.min(wait, 0.1);
      for (const { rotor, axis, speed } of rotors) rotor.rotation[axis] = turn * speed;
      wait = 0;
      return true;
    },
    // the open laptop is seen from the wall side, so what stands there gets out of the way
    clear(on) {
      back.visible === on && (back.visible = !on);
    },
    // tall screens show more of the desk from top to bottom, so the wall steps back
    fit(tall) {
      back.position.z = tall ? -25 : 0;
      top.position.z = tall ? -36 : -32;
    },
  };
}
