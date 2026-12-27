// The room around the desk: wall, wooden desk top, monitor, keyboard, PC, lamp, books, plant, posters.
// Everything here is scenery. One unit is one centimetre; the desk top is y = 0 and the wall is at the back (-z).
// Lamp, books, plant, notebook, pens, gamepad, glasses, clock, postcards, circuit board, wood and plaster are
// ready-made CC0 models and textures from polyhaven.com (see README).
// Nothing casts a real shadow (soft painted ones are used), so the things on the desk keep the light they have.
export function buildRoom(kit, tex, keys, models) {
  const { Group, Mesh, Geometry, Attr, Box, Lathe, Tube, Curve, Plane, Ring, Color, V2, V3, Matrix, Euler, Quat, Standard, Physical, Basic, rounded, canvas } = kit;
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
  // light on the wall: the lamp, the strip behind the monitor, the PC
  for (const [c, a, x, y, w, h] of [["255,178,104", 0.6, 38, 42, 160, 130], ["255,214,160", 0.55, 37, 40, 76, 62], ["58,132,255", 0.62, -4, 30, 150, 100], ["58,132,255", 0.4, -64, 22, 90, 90]]) {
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

  // --- monitor
  frame = at(-4, 0, -37);
  put(back, "metal", slab(25, 19, 0.7, 1.6), "#8f969e");
  put(back, "metal", box(5, 24, 1.6), "#8f969e", at(0, 12, -4.4, 0.06));
  put(back, "matte", box(16, 10, 2.4), "#1a1d22", at(0, 28, -2.6));
  put(back, "matte", slab(70, 36.2, 1.5, 0.9, 0.2).rotateX(Math.PI / 2), "#14171b", at(0, 29.4, -1.2, -0.04));
  put(back, "gloss", box(69.8, 1.2, 0.2), "#20252b", at(0, 11.9, 1.15, -0.04));
  put(back, "light", box(0.7, 0.16, 0.1), "#7cc4ff", at(33, 11.9, 1.3, -0.04));
  const screen = picture(back, new Basic({ map: tex("work/site-fly-d0.webp"), color: "#dfe2e6" }), 68.6, 33.9, at(0, 29.7, 0.42, -0.04));
  screen.receiveShadow = false;
  shade(back, -4, -36, 40, 30);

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
    back.add(caps);
  }
  shade(back, K.x, K.z, 41, 17);
  frame = at(23, 0, -23.5, 0, 0.12);
  {
    const g = new Lathe(Array.from({ length: 15 }, (_, i) => new V2(Math.cos((i / 14) * Math.PI * 0.5) ** 0.55 * 1, Math.sin((i / 14) * Math.PI * 0.5) ** 0.8)), 36), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 3.15, p.getY(i) * (3.3 - p.getZ(i) * -0.55), p.getZ(i) * 5.7);
    g.computeVertexNormals();
    put(back, "gloss", g, "#dfe5ec");
    put(back, "matte", box(0.09, 0.5, 4.2), "#7c8794", at(0, 2.95, -3.1, -0.2));
    put(back, "matte", new Tube(new Curve([new V3(-0.35, 0, 0), new V3(0.35, 0, 0)]), 2, 0.75, 16, false), "#2b3542", at(0, 2.55, -2.9));
  }
  shade(back, 23, -23.5, 10, 15);

  const LAMP = { at: new Matrix().multiplyMatrices(at(51, 0.4, -43, 0, 1.25), new Matrix().makeScale(0.76, 0.76, 0.76)), glow: [38, 49, -46] };

  // --- the PC: glass on the right side, three lit fans at the front
  const pc = at(-63, 0, -26, 0, -0.42);
  frame = pc;
  const W = 22, H = 45, D = 42, dark = "#14181e";
  put(back, "matte", box(W, 1.2, D), dark, at(0, 1.8, 0));
  put(back, "matte", box(W, 1.2, D), dark, at(0, H, 0));
  put(back, "matte", box(1, H - 1, D), dark, at(-W / 2 + 0.5, H / 2 + 1, 0));
  put(back, "matte", box(W, H - 1, 1), dark, at(0, H / 2 + 1, -D / 2 + 0.5));
  for (const x of [-1, 1]) {
    put(back, "matte", box(1.8, H - 1, 1.2), dark, at(x * (W / 2 - 0.9), H / 2 + 1, D / 2 - 0.6));
    for (const z of [-1, 1]) put(back, "matte", box(4, 1.4, 5), "#0b0d10", at(x * 7.5, 0.7, z * 15));
  }
  put(back, "matte", box(1.2, H - 1, 1.6), dark, at(W / 2 - 0.6, H / 2 + 1, -D / 2 + 0.8));
  put(back, "matte", box(W - 2, 9.5, D - 2), "#1a1f27", at(-0.3, 7, 0)); // power supply cover
  const fan = (m) => {
    const keep = frame;
    frame = new Matrix().multiplyMatrices(keep, m);
    put(back, "matte", box(13.4, 13.4, 0.5), "#0b0e13", at(0, 0, -1.2));
    put(back, "light", new Ring(5.5, 6.05, 56), "#bfe2ff", at(0, 0, 0.02));
    put(back, "light", new Ring(6.05, 6.5, 56), "#2f7fe0", at(0, 0, 0));
    put(back, "gloss", spin([[0, 0.5], [1.5, 0.45], [1.7, 0.1], [1.7, -0.9]], 32), "#1b2330", at(0, 0, 0, Math.PI / 2));
    for (let i = 0; i < 9; i++) {
      const g = new Plane(1, 1, 4, 6), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const a = p.getY(k) + 0.5, r = 1.6 + a * 3.7, t = p.getX(k) * (0.5 + a * 0.12) + a * 0.55 + (i * Math.PI * 2) / 9;
        p.setXYZ(k, Math.cos(t) * r, Math.sin(t) * r, p.getX(k) * -0.9 - 0.45);
      }
      g.computeVertexNormals();
      put(back, "leaf", g, "#3d5a80");
    }
    frame = keep;
  };
  for (let i = 0; i < 3; i++) fan(at(0, 8.8 + i * 14.1, D / 2 - 0.25));
  for (let i = 0; i < 2; i++) fan(at(1.5, H - 0.62, -8 + i * 13.5, Math.PI / 2));
  put(back, "gloss", box(4.6, 11.6, 27), "#222a35", at(-3.6, 20.6, -4)); // graphics card
  put(back, "gloss", box(9.5, 4.6, 27), "#2b3543", at(-4.6, 20.6, -4));
  put(back, "light", box(0.12, 0.5, 23), "#6db8ff", at(0.24, 22, -4));
  for (let i = 0; i < 4; i++) {
    put(back, "gloss", box(3.4, 11, 0.7), "#28313d", at(-8, 34.5, 3.2 + i * 1.25));
    put(back, "light", box(0.8, 11, 0.7), ["#9fd4ff", "#6db8ff", "#4a9cf5", "#6db8ff"][i], at(-6, 34.5, 3.2 + i * 1.25));
  }
  const panel = picture(back, new Physical({ color: "#0c1a2c", transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0, envMapIntensity: 2.2, depthWrite: false }), D - 1.2, H - 2, at(W / 2, H / 2 + 1, 0, 0, Math.PI / 2));
  panel.receiveShadow = false;
  put(back, "light", box(0.9, 0.12, 0.9), "#cfe9ff", at(7, H + 0.62, 17));
  shade(back, -63, -26, 34, 56, -0.42);
  const pool = glow("70,150,255", [[0, 0.5], [0.4, 0.2], [1, 0]]);
  frame = pc;
  picture(back, pool, 44, 34, at(3, 0.05, D / 2 + 8, -Math.PI / 2)).receiveShadow = false;

  // --- lamp: it stands where the desk's own light comes from
  frame = new Matrix();
  const halo = picture(back, glow("255,205,140", [[0, 0.6], [0.25, 0.22], [0.6, 0.06], [1, 0]]), 50, 50, at(LAMP.glow[0], LAMP.glow[1], LAMP.glow[2]));
  halo.receiveShadow = false;
  picture(back, glow("255,190,120", [[0, 0.34], [0.5, 0.13], [1, 0]]), 74, 56, at(34, 0.06, -24, -Math.PI / 2)).receiveShadow = false;

  // --- soft shadows under the ready-made things
  shade(back, 72, -39, 34, 24);
  shade(root, 50, 6, 26, 32, -0.3);
  shade(root, -56, 10, 44, 28, 0.32);
  shade(back, -43, -39, 25, 25);
  shade(root, 46, -19, 15, 15);
  mats.leaf = new Standard({ vertexColors: true, roughness: 0.5, envMapIntensity: 1.6, side: 2 });
  finish();

  // --- the ready-made models: [name, picture, parent, matrix, look]
  const shelf = [];
  let bx = 58;
  for (const [i, w] of [[0, 4.3], [1, 3.5], [2, 2.3], [3, 4.1], [4, 4.1], [5, 4.3]]) (bx += w / 2), shelf.push(["book" + i, "books", back, at(bx, 0, -40, 0, 0, 0)]), (bx += w / 2 + 0.1);
  shelf.push(["book6", "books", back, at(bx + 6.2, 0.35, -40, 0, 0, 0.2)]);
  const pile = at(50, 0, 6, 0, -0.3), flat = (y, turn) => new Matrix().multiplyMatrices(pile, new Matrix().multiplyMatrices(at(0, y, 0, 0, turn), at(-11.3, 0, 0, 0, 0, -Math.PI / 2)));
  const list = [
    ["lamp", "lamp", back, LAMP.at, { arm: 1, side: 2 }],
    ["plant", "plant", back, at(-43, 0, -39, 0, 0.6)],
    ["notebook", "notebook", root, at(-56, 0.2, 10, 0, 0.32)],
    ["pens", "pens", root, at(46, 0, -19, 0, 0.5), { arm: 1 }],
    ["gamepad", "gamepad", root, at(-60, 0.1, 33, 0, 1.2)],
    ["clock", "clock", back, at(24, 66, -49.6), { arm: 1 }],
    ["glasses", "glasses", root, new Matrix().multiplyMatrices(pile, at(0, 8.6, 4, 0, 2.7)), { arm: 1 }],
    ["cards", "cards", back, at(-70, 50, -71.7)],
    ["board", "board", back, new Matrix().multiplyMatrices(pc, new Matrix().multiplyMatrices(at(-W / 2 + 1.6, 28, -2, 0, 0, -Math.PI / 2), new Matrix().makeScale(0.8, 0.8, 0.8))), { arm: 1, glow: 0.35 }],
    ...shelf,
    ["book8", "books", root, flat(1.25, 0)],
    ["book7", "books", root, flat(2.5 + 1.8, 0.16)],
    ["book9", "books", root, flat(6.2 + 2.1, -0.1)],
  ];
  const skin = new Map();
  const material = (pic, { arm, side, glow: lit } = {}) => {
    if (skin.has(pic)) return skin.get(pic);
    const t = (n) => ((n = tex(n)), (n.wrapS = n.wrapT = kit.repeat), n), map = t(`room_${pic}.webp`), o = { map, roughness: 0.62, envMapIntensity: 1.6 };
    if (arm) (o.roughnessMap = o.metalnessMap = t(`room_${pic}_arm.webp`)), (o.metalnessMap.colorSpace = ""), (o.roughness = o.metalness = 1);
    if (side) o.side = side;
    if (lit) (o.emissive = "#ffffff"), (o.emissiveMap = map), (o.emissiveIntensity = lit);
    const m = new Standard(o);
    skin.set(pic, m);
    return m;
  };
  for (const [, pic, , , look] of list) material(pic, look); // ask for the pictures at once
  models((get) => {
    const add = (name, mat, where, m) => {
      const mesh = new Mesh(get(name), mat);
      mesh.receiveShadow = mat !== bulb;
      mesh.applyMatrix4(m);
      where.add(mesh);
    };
    const bulb = new Basic({ color: "#fff1d6" });
    for (const [name, pic, where, m, look] of list) add(name, material(pic, look), where, m);
    add("bulb", bulb, back, LAMP.at);
  });

  return {
    root,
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
