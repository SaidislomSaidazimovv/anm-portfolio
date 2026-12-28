// The desktop on the big monitor: a lock screen, a password and a small Windows 11 (26H2) look-alike, drawn on one canvas.
// Everything is laid out in its own units (1440 wide on computers, 1000 on phones) and scaled to the canvas.
// draw() paints the whole screen and notes every clickable place in `zones`, the top one last.
import { pictures, glyphs } from "./windows-icons.js";

const PASSWORD = "1234";
const HINT = "one, two, three, four";
const FONT = '"Segoe UI Variable Text", "Segoe UI", "Selawik WinUI", "DM Sans", sans-serif';
const MONO = '"Cascadia Mono", Consolas, "DM Mono", monospace';
const THEMES = {
  dark: { win: "#202020", side: "#1c1c1c", layer: "#272727", card: "#2f2f2f", line: "rgba(255,255,255,.09)", text: "#ffffff", sub: "#c4c4c4", hover: "rgba(255,255,255,.075)", press: "rgba(255,255,255,.12)", accent: "#4cc2ff", onAccent: "#00263a", bar: "rgba(26,28,34,.8)", menu: "rgba(40,42,48,.93)", field: "#2d2d2d", good: "#6ccb5f" },
  light: { win: "#f3f3f3", side: "#ececec", layer: "#fbfbfb", card: "#ffffff", line: "rgba(0,0,0,.1)", text: "#1a1a1a", sub: "#5c5c5c", hover: "rgba(0,0,0,.05)", press: "rgba(0,0,0,.09)", accent: "#005fb8", onAccent: "#ffffff", bar: "rgba(238,241,247,.84)", menu: "rgba(247,248,250,.95)", field: "#ffffff", good: "#0f7b0f" },
};
// name, picture, small picture, film. The first one is there at the start; the lock screen shows the same one.
const WALLS = [
  ["Dream Chaser", "wall_dream.webp", "wall_dream_s.webp", "wall_dream.mp4"],
  ["Winter Silence", "wall_winter.webp", "wall_winter_s.webp", "wall_winter.mp4"],
  ["Miku in the studio", "wall_miku_room.webp", "wall_miku_room_s.webp", "wall_miku_room.mp4"],
  ["Midnight Carlotta", "wall_carlotta.webp", "wall_carlotta_s.webp", "wall_carlotta.mp4"],
  ["Scarlet", "wall_nikke.webp", "wall_nikke_s.webp", "wall_nikke.mp4"],
  ["Nino", "wall_nino.webp", "wall_nino_s.webp", "wall_nino.mp4"],
  ["Violet lily", "wall_lily.webp", "wall_lily_s.webp"],
  ["Hatsune Miku x ROG", "wall_miku_rog.webp", "wall_miku_rog_s.webp"],
  ["Red smile", "wall_red.webp", "wall_red_s.webp"],
  ["Gachiakuta", "wall_gachi.webp", "wall_gachi_s.webp"],
  ["Death Note", "wall_apple.webp", "wall_apple_s.webp"],
  ["Table Mountain", "win_coast.webp"], ["Clarens at night", "win_hills.webp"], ["Venice sunset", "win_sunset.webp"], ["Blocks", "room_screen.webp"],
];
// where the clock of the lock screen stands (0 left, 1 right), so that it doesn't cover anyone
const CLOCK = { "wall_dream.webp": 0.82, "wall_winter.webp": 0.8, "wall_carlotta.webp": 0.2, "wall_nikke.webp": 0.82, "wall_nino.webp": 0.3, "wall_lily.webp": 0.2, "wall_miku_rog.webp": 0.8, "wall_red.webp": 0.5, "wall_gachi.webp": 0.84, "wall_apple.webp": 0.3 };
const BAR = 48;

export function buildWindows({ canvas, url, open, say, person, bio, sheets, tools, links, cv, projects, touch, film }) {
  const screen = canvas.getContext("2d");
  let g = screen;
  const last = (a) => a[a.length - 1];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let small = false, tall = false, k = 1, W = 1440, H = 626, S = { x: 0, w: 1440 }; // S: the part of the screen a phone shows
  let t = THEMES.dark, theme = "dark", wall = 0, dim = 0, night = false, volume = 64;
  let mode = "lock", stage = 0, pass = "", peek = false, wrong = false, misses = 0; // stage: 0 lock picture, 1 sign-in, 2 welcome, 3 restart
  let dirty = true, live = false, now = 0, minute = -1, blink = 0;
  let zones = [], clips = [], hover = null, held = null, over = null, pointer = null, wheelLeft = 0;
  let start = false, startQuery = "", flyout = null, ctx = null, picked = null, monthShift = 0;
  let wins = [], nextId = 1, focus = null;
  let lastClick = { id: null, at: 0 };
  const anims = new Set();
  const redraw = () => (dirty = true);
  // a moving wallpaper is not painted here: this picture is left clear and the film shows through it (see desk.js)
  const setWall = (n) => ((wall = n), film.want(WALLS[n][3] || null), redraw());
  const moving = () => !!WALLS[wall][3] && film.on(WALLS[wall][3]);
  const thumb = (n) => WALLS.find((w) => w[1] === n)?.[2] || n;
  const name = person.name.join(" ");

  // --- pictures and type
  const store = new Map();
  let loaded = 0;
  function image(key, src) {
    let e = store.get(key);
    if (!e) {
      const i = new Image();
      e = { i, ok: false, done: null };
      store.set(key, e);
      i.src = src();
      // unpacked in the background, so a big picture never holds up a frame
      e.done = i.decode().then(() => {
        if (key.startsWith("svg:")) {
          const c = document.createElement("canvas");
          (c.width = c.height = 96), c.getContext("2d").drawImage(i, 0, 0, 96, 96), (e.i = c);
        }
        (e.ok = true), loaded++, redraw();
      }, () => {});
    }
    return e.ok ? e.i : null;
  }
  const asset = (n) => image(n, () => url(n));
  const icon = (n, x, y, s) => {
    const i = n.endsWith(".webp") ? asset(n) : image("svg:" + n, () => "data:image/svg+xml," + encodeURIComponent(pictures[n]));
    i && g.drawImage(i, x, y, s, s);
  };
  const paths = new Map();
  function glyph(n, x, y, s, color = t.text) {
    paths.has(n) || paths.set(n, new Path2D(glyphs[n][1]));
    const f = s / glyphs[n][0];
    g.save(), g.translate(x, y), g.scale(f, f), (g.fillStyle = color), g.fill(paths.get(n)), g.restore();
  }
  const font = (size, weight = 400, mono) => (g.font = `${weight} ${size}px ${mono ? MONO : FONT}`);
  function text(s, x, y, size = 14, { w = 400, c = t.text, a = "left", max, mono } = {}) {
    font(size, w, mono);
    if (max && g.measureText(s).width > max) {
      while (s.length > 1 && g.measureText(s + "…").width > max) s = s.slice(0, -1);
      s = s.trimEnd() + "…";
    }
    (g.fillStyle = c), (g.textAlign = a), (g.textBaseline = "alphabetic");
    g.fillText(s, x, y);
    return g.measureText(s).width;
  }
  // wrapped text; returns the y under the last line
  function para(s, x, y, max, size = 14, lh = size * 1.45, o = {}) {
    for (const l of wrap(s, max, size, o.w, o.mono)) text(l.s, o.a === "center" ? x + max / 2 : x, y, size, o), (y += lh);
    return y;
  }
  function wrap(s, max, size, w = 400, mono) {
    font(size, w, mono);
    const out = [];
    let at = 0;
    for (const row of s.split("\n")) {
      let line = "", from = at;
      for (const word of row.split(/(?<= )/)) {
        if (line && g.measureText((line + word).trimEnd()).width > max) out.push({ s: line, at: from }), (from += line.length), (line = "");
        let rest = word;
        while (rest.length > 1 && g.measureText(rest.trimEnd()).width > max) {
          let n = rest.length - 1;
          while (n > 1 && g.measureText(rest.slice(0, n)).width > max) n--;
          out.push({ s: rest.slice(0, n), at: from }), (from += n), (rest = rest.slice(n));
        }
        line += rest;
      }
      out.push({ s: line, at: from });
      at += row.length + 1;
    }
    return out;
  }
  const rr = (x, y, w, h, r) => (g.beginPath(), g.roundRect(x, y, w, h, r));
  const fill = (x, y, w, h, r, c) => (rr(x, y, w, h, r), (g.fillStyle = c), g.fill());
  const stroke = (x, y, w, h, r, c, lw = 1) => (rr(x + 0.5, y + 0.5, w - 1, h - 1, r), (g.strokeStyle = c), (g.lineWidth = lw), g.stroke());
  // window shadows are blurred once, then stretched to any size from their nine parts
  const blurs = new Map();
  function shadow(x, y, w, h, r, blur, a) {
    const key = `${blur} ${a} ${r} ${k}`, m = blur * 1.6, c = m + blur + r + 2, size = c * 2 + 2;
    let b = blurs.get(key);
    if (!b) {
      (b = document.createElement("canvas")).width = b.height = Math.ceil(size * k);
      const d = b.getContext("2d"), far = size * k * 2;
      d.scale(k, k), (d.shadowColor = `rgba(0,0,0,${a})`), (d.shadowBlur = blur * k), (d.shadowOffsetX = far), (d.shadowOffsetY = blur * 0.35 * k);
      d.beginPath(), d.roundRect(m - far / k, m, size - m * 2, size - m * 2, r), d.fill();
      blurs.set(key, b);
    }
    const X = [x - m, x - m + c, x + w + m - c, x + w + m], Y = [y - m, y - m + c, y + h + m - c, y + h + m], U = [0, c * k, (size - c) * k, size * k];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) (i === 1 && j === 1) || g.drawImage(b, U[i], U[j], U[i + 1] - U[i], U[j + 1] - U[j], X[i], Y[j], X[i + 1] - X[i], Y[j + 1] - Y[j]);
  }
  // a picture cropped to fill a box; the result is kept at the size it is shown
  const fitted = new Map();
  function cover(i, x, y, w, h) {
    const W1 = Math.max(1, Math.round(w * k)), H1 = Math.max(1, Math.round(h * k)), key = `${i.src} ${W1} ${H1}`;
    let c = fitted.get(key);
    if (!c) {
      const f = Math.max(W1 / i.width, H1 / i.height), a = W1 / f, b = H1 / f;
      ((c = document.createElement("canvas")).width = W1), (c.height = H1);
      const d = c.getContext("2d");
      (d.imageSmoothingQuality = "high"), d.drawImage(i, (i.width - a) / 2, (i.height - b) / 2, a, b, 0, 0, W1, H1);
      fitted.size > 40 && fitted.delete(fitted.keys().next().value);
    } else fitted.delete(key);
    fitted.set(key, c);
    g.drawImage(c, x, y, w, h);
  }
  // frosted glass: a tiny copy of the wallpaper stretched back up, kept at full size so drawing it is a plain copy
  const soft = new Map();
  const piece = (b, x, y, w, h) => {
    const X = Math.max(0, Math.floor(x * k)), Y = Math.max(0, Math.floor(y * k)), a = Math.min(b.width, Math.ceil((x + w) * k)) - X, c = Math.min(b.height, Math.ceil((y + h) * k)) - Y;
    a > 0 && c > 0 && g.drawImage(b, X, Y, a, c, X / k, Y / k, a / k, c / k);
  };
  function frost(key) {
    const i = asset(key);
    if (!i) return null;
    if (!soft.has(key)) {
      let c = document.createElement("canvas"), d;
      (c.width = 300), (c.height = 130), (d = c.getContext("2d")).drawImage(i, 0, 0, 300, 130);
      for (const [w, h] of [[96, 42], [30, 14], [96, 42], [300, 130], [canvas.width, canvas.height]]) {
        const n = document.createElement("canvas");
        (n.width = w), (n.height = h), (d = n.getContext("2d")), (d.imageSmoothingQuality = "high"), d.drawImage(c, 0, 0, w, h), (c = n);
      }
      soft.set(key, c);
    }
    return soft.get(key);
  }
  function glass(x, y, w, h, r, tint) {
    const b = frost(WALLS[wall][1]);
    g.save(), rr(x, y, w, h, r), g.clip();
    b ? piece(b, x, y, w, h) : ((g.fillStyle = "#24344e"), g.fillRect(x, y, w, h));
    (g.fillStyle = tint), g.fillRect(x, y, w, h), g.restore();
  }

  // --- clickable places
  function clip(x, y, w, h) {
    const p = last(clips);
    if (p) { const x1 = Math.min(x + w, p.x + p.w), y1 = Math.min(y + h, p.y + p.h); (x = Math.max(x, p.x)), (y = Math.max(y, p.y)), (w = x1 - x), (h = y1 - y); }
    clips.push({ x, y, w, h });
    g.save(), g.beginPath(), g.rect(x, y, Math.max(0, w), Math.max(0, h)), g.clip();
  }
  const unclip = () => (clips.pop(), g.restore());
  function zone(id, x, y, w, h, o = {}) {
    const c = last(clips);
    zones.push({ id, x, y, w, h, c, ...o });
    return hover === id;
  }
  const inside = (z, p) => p.x >= z.x && p.x < z.x + z.w && p.y >= z.y && p.y < z.y + z.h && (!z.c || (p.x >= z.c.x && p.x < z.c.x + z.c.w && p.y >= z.c.y && p.y < z.c.y + z.c.h));
  const find = (p, test = () => true) => { for (let i = zones.length - 1; i >= 0; i--) if (inside(zones[i], p) && test(zones[i])) return zones[i]; return null; };
  // a plain button with a hover shade
  function button(id, x, y, w, h, click, { r = 4, c, on, hoverC } = {}) {
    const hot = zone(id, x, y, w, h, { click });
    if (c || on || hot) fill(x, y, w, h, r, hot ? hoverC || c || t.hover : c || t.hover);
    if (hot && (c || on) && !hoverC) fill(x, y, w, h, r, t.hover);
    return hot;
  }

  // --- animation
  function animate(ms, fn, done) {
    anims.add({ t0: null, ms, fn, done });
    redraw();
  }

  // --- files
  const sheetText = (s) =>
    s.title.toUpperCase() + "\n\n" + s.entries.map((e) => [[e.name, e.role].filter(Boolean).join(" · "), e.when, e.text, ...(e.list || []).map((l) => "- " + l)].filter(Boolean).join("\n")).join("\n\n");
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const note = (n, body) => ({ name: n, icon: "text", kind: "Text Document", run: () => launch("notepad", { title: n, text: body, at: 0 }) });
  const about = `${name}\n${person.fields.map(([a, b]) => `${a}: ${b}`).join("\n")}\n\n${bio.text}\n\n${person.tagline}`;
  const dir = (n, kids, more = {}) => ({ name: n, icon: "win_folder.webp", kind: "File folder", kids, ...more });
  const shots = (p) => p.site ? [...Array(Math.min(4, p.site.wide[0])).keys()].map((i) => `work/site-${p.site.name}-d${i}.webp`) : ["work/mirror-1.webp", "work/mirror-2.webp"];
  const photo = (n, list, i) => ({ name: n, icon: "photos", kind: "Picture", thumb: list[i], run: () => launch("photos", { list, i, title: n }) });
  const resume = { name: "Resume.pdf", icon: "pdf", kind: "PDF", run: () => open(url(cv)) };
  const work = dir("Projects", projects.map((p, i) => dir(p.name, [
    { name: p.name + ".url", icon: "edge", kind: "Internet Shortcut", run: () => browse(i) },
    note("README.txt", `${p.name}\n\n${p.intro}\n\nBuilt with ${p.tools.join(", ")}.\n\n${p.url}`),
    ...shots(p).map((s, j, l) => photo(`screenshot-${j + 1}.webp`, l, j)),
  ])));
  const wallFiles = WALLS.map((w) => w[1]);
  const pics = dir("Pictures", WALLS.map((w, i) => photo(w[0] + ".webp", wallFiles, i)));
  const docs = dir("Documents", [resume, note("About me.txt", about), ...sheets.map((s) => note(cap(s.title) + ".txt", sheetText(s))), note("Tools.txt", tools.map(([a, b]) => `${a}: ${b}`).join("\n"))]);
  const contact = dir("Contact", links.map((l) => ({ name: l.app, icon: { GitHub: "github", LinkedIn: "linkedin", Telegram: "telegram", Mail: "mail", X: "x" }[l.app] || "link", kind: "Internet Shortcut", run: () => open(l.url) })));
  const bin = dir("Recycle Bin", [], { icon: "win_bin.webp" });
  const desktop = dir("Desktop", [work, docs, pics, contact, resume, note("About me.txt", about)]);
  const pc = dir("This PC", [desktop, docs, pics, work, contact], { icon: "desktopPc" });
  const home = dir("Home", [desktop, docs, pics, work, contact], { icon: "home" });
  const pathOf = new Map([[home, [home]], [pc, [pc]], [bin, [bin]]]);
  for (const d of [desktop, docs, pics, work, contact]) pathOf.set(d, [pc, d]);
  for (const d of work.kids) pathOf.set(d, [pc, work, d]);
  const DESK = [bin, pc, work, docs, pics, contact, resume, { name: "Microsoft Edge", icon: "edge", run: () => launch("edge") }, { name: "VS Code", icon: "vscode", run: () => launch("vscode") }];

  // --- apps
  const APPS = {
    explorer: { name: "File Explorer", icon: "win_folder.webp", w: 760, h: 440, make: (o) => ({ dir: home, back: [], fwd: [], sy: 0, ...o }), title: (w) => w.dir.name, draw: explorer },
    edge: { name: "Microsoft Edge", icon: "edge", w: 900, h: 500, make: (o) => ({ tabs: [{ p: -1, y: 0 }], tab: 0, ...o }), title: () => "Microsoft Edge", draw: edge, bare: true },
    notepad: { name: "Notepad", icon: "text", w: 560, h: 400, make: (o) => ({ title: "Untitled", text: "", at: 0, sy: 0, ...o }), title: (w) => `${w.dirty ? "*" : ""}${w.title} - Notepad`, draw: notepad, key: typeNote, types: true },
    photos: { name: "Photos", icon: "photos", w: 720, h: 420, make: (o) => ({ list: wallFiles, i: 0, ...o }), title: () => "Photos", draw: photos, key: (w, e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; d && (w.i = (w.i + d + w.list.length) % w.list.length); return !!d; } },
    terminal: { name: "Terminal", icon: "terminal", w: 700, h: 400, make: () => ({ lines: ["Windows PowerShell", "Type help to see what you can do here.", ""], input: "", past: [], n: 0, sy: 0 }), title: () => "Windows PowerShell", draw: terminal, key: typeTerminal, types: true },
    calculator: { name: "Calculator", icon: "calculator", w: 300, h: 440, make: () => ({ show: "0", a: null, op: null, fresh: true, line: "" }), title: () => "Calculator", draw: calculator, key: (w, e) => { const m = { "*": "×", "/": "÷", "-": "−", Enter: "=", Backspace: "⌫", ",": ".", Delete: "C" }[e.key] || e.key; return /^([0-9.+=%C]|×|÷|−|⌫)$/.test(m) && (press(w, m), true); } },
    vscode: { name: "Visual Studio Code", icon: "vscode", w: 860, h: 480, make: () => ({ file: 0, sy: 0 }), title: (w) => `${CODE[w.file][0]} - anm-portfolio - Visual Studio Code`, draw: vscode },
    settings: { name: "Settings", icon: "settings", w: 800, h: 470, make: (o) => ({ page: "System", sy: 0, ...o }), title: () => "Settings", draw: settings },
    mail: { name: "Mail", icon: "mail", run: () => open(links.find((l) => l.app === "Mail").url) },
  };
  const PINNED = ["explorer", "edge", "terminal", "vscode", "notepad"];
  const pins = () => (small ? PINNED.slice(0, 4) : PINNED);

  function launch(id, o) {
    const a = APPS[id];
    (start = false), (flyout = ctx = null);
    if (a.run) return a.run();
    let w = wins.find((v) => v.app === id && !(o && (id === "notepad" || id === "explorer")));
    if (w) o && Object.assign(w, a.make(o));
    else {
      w = { id: nextId++, app: id, ...a.make(o) };
      const n = wins.length % 5, area = H - BAR;
      (w.w = Math.min(a.w, S.w - 16)), (w.h = Math.min(a.h, area - 12));
      (w.x = S.x + (S.w - w.w) / 2 + (small ? 0 : (n - 2) * 26)), (w.y = Math.max(6, (area - w.h) / 2 + (small ? 0 : (n - 2) * 14)));
      w.max = small && id !== "calculator";
      wins.push(w);
      w.vis = 0;
      animate(170, (e) => (w.vis = 1 - (1 - e) ** 3));
    }
    front(w);
    return w;
  }
  function front(w) {
    (w.min = false), (wins = wins.filter((v) => v !== w)), wins.push(w), (focus = w), redraw();
  }
  function topWin() {
    focus = last(wins.filter((v) => !v.min)) || null;
  }
  const close = (w) => animate(110, (e) => (w.vis = 1 - e), () => ((wins = wins.filter((v) => v !== w)), topWin()));
  const hide = (w) => animate(120, (e) => (w.vis = 1 - e), () => ((w.min = true), (w.vis = 1), topWin()));
  function browse(i) {
    const w = wins.find((v) => v.app === "edge") || launch("edge", {});
    let n = w.tabs.findIndex((b) => b.p === i);
    if (n < 0) {
      if (w.tabs[w.tab].p < 0) w.tabs[w.tab] = { p: i, y: 0 }, (n = w.tab);
      else w.tabs.push({ p: i, y: 0 }), (n = w.tabs.length - 1);
      if (w.tabs.length > 5) w.tabs.shift(), n--;
    }
    w.tab = n;
    front(w);
  }
  function openItem(f) {
    (picked = null), (start = false);
    if (!f.kids) return f.run();
    const w = focus?.app === "explorer" ? focus : null;
    w && over?.startsWith("ex" + w.id) ? go(w, f) : launch("explorer", { dir: f });
  }
  function go(w, d) {
    w.back.push(w.dir), (w.fwd = []), (w.dir = d), (w.sy = 0), redraw();
  }

  // --- the screen
  function draw() {
    (zones = []), (clips = []);
    g.setTransform(k, 0, 0, k, 0, 0);
    (g.globalAlpha = 1), (g.imageSmoothingQuality = "high");
    moving() && g.clearRect(0, 0, W, H);
    if (mode === "lock") drawLock();
    else drawDesk();
    if (night && moving()) (g.fillStyle = "rgba(255,150,40,.16)"), g.fillRect(0, 0, W, H); // a film can't be multiplied from here
    else if (night) (g.globalCompositeOperation = "multiply"), (g.fillStyle = "#ffd9a0"), g.fillRect(0, 0, W, H), (g.globalCompositeOperation = "source-over");
    if (dim) (g.fillStyle = `rgba(0,0,0,${dim * 0.75})`), g.fillRect(0, 0, W, H);
  }
  const clock = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false }).replace(/^24/, "00");
  const longDate = () => new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  let slide = 0; // 0: lock picture, 1: sign-in
  function dots(cx, cy, r, color = "#fff") {
    for (let i = 0; i < 5; i++) {
      const p = ((now / 1700 + 1 - i * 0.055) % 1), e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2, a = e * Math.PI * 4 - Math.PI / 2;
      g.beginPath(), g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.12, 0, 7), (g.fillStyle = color), g.fill();
    }
  }
  function face(cx, cy, r) {
    const i = asset("photo.webp");
    g.save(), g.beginPath(), g.arc(cx, cy, r, 0, 7), (g.fillStyle = "#d8dde6"), g.fill(), g.clip();
    i && g.drawImage(i, i.width * 0.14, i.height * 0.04, i.width * 0.72, i.height * 0.72, cx - r, cy - r, r * 2, r * 2);
    g.restore();
  }
  function drawLock() {
    const cx = W / 2, pic = moving() ? null : asset(WALLS[wall][1]);
    if (stage === 3) {
      (g.fillStyle = "#000"), g.fillRect(0, 0, W, H), icon("start", cx - 38, H * 0.3, 76), dots(cx, H * 0.72, 15), text("Restarting", cx, H * 0.86, 15, { a: "center", c: "#fff" });
      return;
    }
    moving() || ((g.fillStyle = "#123"), g.fillRect(0, 0, W, H)), pic && cover(pic, 0, 0, W, H);
    const s = slide, u = small ? 1 : 1.1;
    if (s > 0) {
      const b = frost(WALLS[wall][1]);
      (g.globalAlpha = s), b && g.drawImage(b, 0, 0, W, H), (g.fillStyle = "rgba(0,0,0,.28)"), g.fillRect(0, 0, W, H), (g.globalAlpha = 1);
    }
    if (tall && s < 1) (g.fillStyle = `rgba(0,0,0,${0.42 * (1 - s)})`), g.fillRect(0, 0, W, H); // a phone has no room beside the picture for the clock
    if (s < 1) {
      const lx = tall ? cx : W * (CLOCK[WALLS[wall][1]] ?? 0.5);
      g.save(), (g.globalAlpha = 1 - s), g.translate(0, -90 * s);
      (g.shadowColor = "rgba(0,0,0,.6)"), (g.shadowBlur = 14 * k);
      text(clock(), lx, 118 * u, 92 * u, { w: 600, a: "center", c: "#fff" });
      text(longDate(), lx, 152 * u, 21 * u, { w: 400, a: "center", c: "#fff" });
      glyph("lock-closed", lx - 9, 22, 18, "#fff");
      live && text(touch ? "Tap to unlock" : "Click or press any key to unlock", lx, H - 26, 14, { a: "center", c: "rgba(255,255,255,.9)" });
      g.restore();
    }
    const rx = S.x + S.w - 22;
    if (!tall || s < 1) glyph("battery-10", rx - 22, H - 38, 20, "#fff"), glyph("wifi-1", rx - 52, H - 38, 20, "#fff");
    if (stage === 0) return void zone("lock", 0, 0, W, H, { click: wake });
    zone("back", 0, 0, W, H, { quiet: true });
    g.save(), (g.globalAlpha = s), g.translate(0, 26 * (1 - s));
    const r = small ? 40 : 66, top = small ? 16 : 74;
    face(cx, top + r, r);
    text(name, cx, top + r * 2 + (small ? 26 : 40), small ? 19 : 26, { w: 600, a: "center", c: "#fff" });
    const y = top + r * 2 + (small ? 38 : 62), w = 288;
    if (stage === 2) dots(cx - 46, y + 18, 9), text("Welcome", cx - 22, y + 24, 19, { c: "#fff" });
    else {
      const x = cx - w / 2;
      fill(x, y, w, 34, 5, "rgba(20,20,22,.72)"), stroke(x, y, w, 34, 5, "rgba(255,255,255,.22)");
      g.save(), rr(x, y, w, 34, 5), g.clip(), (g.fillStyle = "#4cc2ff"), g.fillRect(x, y + 32, w, 2), g.restore();
      const shown = peek ? pass : "●".repeat(pass.length);
      pass ? text(shown, x + 12, y + (peek ? 23 : 22), peek ? 16 : 12, { c: "#fff" }) : text("Password", x + 12, y + 22, 14, { c: "rgba(255,255,255,.66)" });
      if (blink && live) (font(peek ? 16 : 12), (g.fillStyle = "#fff"), g.fillRect(x + 12 + (pass ? g.measureText(shown).width + 1 : 0), y + 8, 1.2, 18));
      if (pass) button("peek", x + w - 64, y + 4, 28, 26, () => (peek = !peek), { hoverC: "rgba(255,255,255,.14)" }), glyph("eye", x + w - 58, y + 9, 16, "#fff");
      button("enter", x + w - 33, y + 4, 28, 26, signIn, { hoverC: "rgba(255,255,255,.14)" }), glyph("arrow-right", x + w - 27, y + 9, 16, "#fff");
      let m = y + 56;
      if (wrong) text("The password is incorrect. Try again.", cx, m, 14, { a: "center", c: "#fff" }), (m += 21);
      if (misses) text("Password hint: " + HINT, cx, m, 14, { a: "center", c: "rgba(255,255,255,.86)" }), (m += 21);
      if (touch) {
        const kw = 76, kh = 37, x0 = cx - kw * 1.5 - 6, y0 = Math.max(y + 46, m - 10);
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "ok"].forEach((c, i) => {
          const X = x0 + (i % 3) * (kw + 6), Y = y0 + ((i / 3) | 0) * (kh + 5);
          button("pad" + c, X, Y, kw, kh, () => (c === "ok" ? signIn() : c === "⌫" ? ((pass = pass.slice(0, -1)), (wrong = false)) : type(c)), { r: 6, c: c === "ok" ? "rgba(76,194,255,.9)" : "rgba(255,255,255,.16)" });
          c === "ok" ? glyph("arrow-right", X + kw / 2 - 10, Y + kh / 2 - 10, 20, "#00263a") : c === "⌫" ? glyph("backspace", X + kw / 2 - 10, Y + kh / 2 - 10, 20, "#fff") : text(c, X + kw / 2, Y + 25, 18, { w: 600, a: "center", c: "#fff" });
        });
      }
    }
    g.restore();
  }
  function wake() {
    if (stage) return;
    (stage = 1), (pass = ""), (wrong = false), (peek = false);
    animate(320, (e) => (slide = 1 - (1 - e) ** 3));
    say("Sign in. Type the password and press Enter.");
  }
  function type(c) {
    pass.length < 24 && ((pass += c), (wrong = false), redraw());
  }
  function signIn() {
    if (stage !== 1) return;
    if (pass !== PASSWORD) {
      (wrong = true), misses++, (pass = ""), say("The password is incorrect. Password hint: " + HINT), redraw();
      return;
    }
    (stage = 2), (misses = 0), (wrong = false);
    animate(1100, () => {}, () => {
      (mode = "desk"), (stage = 0), (slide = 0), (pass = ""), topWin();
      let e0 = 1;
      animate(260, (e) => (fade = 1 - e), () => (fade = 0));
      say("Unlocked. The Windows desktop is open: Projects, Documents, Pictures, Contact, Edge, Visual Studio Code and more.");
    });
  }
  let fade = 0, fontsIn = 0;
  const backdrop = { key: null, c: document.createElement("canvas") };
  backdrop.g = backdrop.c.getContext("2d");
  function lock() {
    (mode = "lock"), (stage = 0), (slide = 0), (pass = ""), (start = false), (flyout = ctx = null), (hover = over = null), redraw(), say("Locked.");
  }
  function restart() {
    lock(), (stage = 3), (wins = []), (focus = null);
    animate(2600, () => {}, () => (stage = 0));
  }

  function drawDesk() {
    const area = H - BAR;
    zone("desk", 0, 0, W, H, { click: () => ((picked = null), closeAll()), menu: deskMenu });
    const cw = small ? 78 : 84, ch = small ? 80 : 88, rows = Math.floor((area - 8) / ch);
    const spot = (i) => [S.x + 6 + ((i / rows) | 0) * cw, 6 + (i % rows) * ch];
    DESK.forEach((f, i) => {
      const id = "d" + i;
      zone(id, ...spot(i), cw - 4, ch - 4, { click: () => ((picked = id), closeAll()), dbl: () => openItem(f), menu: () => ((picked = id), [["Open", "open", () => openItem(f)]]) });
    });
    // the wallpaper with its icons is painted once and kept until something on it changes
    const own = (id) => (/^d\d+$/.test(id) ? id : ""), clear = moving(), key = [wall, clear, own(picked), own(hover), loaded, fontsIn, k, S.x].join();
    if (key !== backdrop.key) {
      backdrop.key = key;
      (backdrop.c.width = canvas.width), (backdrop.c.height = canvas.height);
      (g = backdrop.g), g.setTransform(k, 0, 0, k, 0, 0);
      const pic = clear ? null : asset(WALLS[wall][1]);
      clear || ((g.fillStyle = "#16324f"), g.fillRect(0, 0, W, H)), pic && cover(pic, 0, 0, W, H);
      DESK.forEach((f, i) => {
        const [x, y] = spot(i), on = picked === "d" + i;
        if (on || hover === "d" + i) fill(x, y, cw - 4, ch - 4, 4, on ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.12)"), on && stroke(x, y, cw - 4, ch - 4, 4, "rgba(255,255,255,.28)");
        fileIcon(f, x + (cw - 4) / 2 - 21, y + 7, 42);
        g.save(), (g.shadowColor = "rgba(0,0,0,.9)"), (g.shadowBlur = 5 * k), (g.shadowOffsetY = k);
        wrap(f.name, cw - 3, 12).slice(0, 2).forEach((v, j) => text(v.s.trim(), x + (cw - 4) / 2, y + 62 + j * 14, 12, { a: "center", c: "#fff" })), g.restore();
      });
      g = screen;
    }
    g.drawImage(backdrop.c, 0, 0, W, H);
    for (const w of wins) w.min || drawWin(w);
    drawBar();
    start && drawStart();
    flyout === "cal" && drawCalendar();
    flyout === "quick" && drawQuick();
    ctx && drawMenu();
    if (fade > 0) (g.fillStyle = `rgba(8,20,36,${fade})`), g.fillRect(0, 0, W, H);
  }
  function fileIcon(f, x, y, s) {
    if (f.icon === "desktopPc") return pcIcon(x, y, s);
    if (f.icon === "home") return glyph("home", x, y, s, t.accent);
    if (f.thumb) {
      const i = asset(thumb(f.thumb));
      if (i) { const h = s * 0.72; g.save(), rr(x, y + (s - h) / 2, s, h, 3), g.clip(), cover(i, x, y + (s - h) / 2, s, h), g.restore(); return; }
    }
    icon(f.icon, x, y, s);
  }
  const pcIcon = (x, y, s) => icon("pc", x, y, s);
  const closeAll = () => ((start = false), (flyout = ctx = null), (startQuery = ""));
  const deskMenu = () => [
    ["Refresh", "arrow-clockwise", () => {}],
    ["New text file", "document", () => launch("notepad", {})],
    ["Open in Terminal", "code", () => launch("terminal")],
    null,
    ["Next desktop background", "image", () => setWall((wall + 1) % WALLS.length)],
    ["Personalize", "paint-brush", () => launch("settings", { page: "Personalization" })],
  ];
  function drawMenu() {
    const w = 240, h = ctx.items.reduce((s, i) => s + (i ? 32 : 9), 8);
    const x = clamp(ctx.x, S.x + 4, S.x + S.w - w - 4), y = clamp(ctx.y, 4, H - BAR - h - 4);
    shadow(x, y, w, h, 8, 18, 0.35), glass(x, y, w, h, 8, t.menu), stroke(x, y, w, h, 8, t.line);
    zone("ctx", x, y, w, h, {});
    let Y = y + 4;
    ctx.items.forEach((i, n) => {
      if (!i) return (g.fillStyle = t.line), g.fillRect(x, Y + 4, w, 1), void (Y += 9);
      button("ctx" + n, x + 4, Y, w - 8, 32, () => ((ctx = null), i[2]())), glyph(i[1], x + 14, Y + 8, 16), text(i[0], x + 42, Y + 21, 14), (Y += 32);
    });
  }

  // --- windows
  function drawWin(w) {
    const a = APPS[w.app], on = focus === w, area = H - BAR;
    const [x, y, ww, h] = w.max ? [small ? S.x : 0, 0, small ? S.w : W, area] : [w.x, w.y, w.w, w.h], r = w.max ? 0 : 8;
    g.save();
    if (w.vis < 1) { const s = 0.92 + 0.08 * w.vis; (g.globalAlpha = w.vis), g.translate(x + ww / 2, y + h / 2), g.scale(s, s), g.translate(-x - ww / 2, -y - h / 2); }
    r && shadow(x, y, ww, h, r, on ? 34 : 14, on ? 0.45 : 0.25);
    glass(x, y, ww, h, r, theme === "dark" ? "rgba(32,32,32,.9)" : "rgba(243,243,243,.9)");
    zone("w" + w.id, x, y, ww, h, { win: w });
    const drag = w.max ? null : (dx, dy) => ((w.x = clamp(w.x + dx, S.x - w.w + 90, S.x + S.w - 90)), (w.y = clamp(w.y + dy, 0, area - 32)));
    zone("wt" + w.id, x, y, ww, 34, { win: w, drag, dbl: () => small || (w.max = !w.max) });
    if (!a.bare) {
      a.icon && icon(w.app === "explorer" && w.dir.icon.endsWith(".webp") ? w.dir.icon : a.icon, x + 12, y + 9, 16);
      text(a.title(w), x + 36, y + 22, 12.5, { c: on ? t.text : t.sub, max: ww - 190 });
    }
    // minimise, maximise, close
    const bw = small ? 40 : 46;
    [["subtract", () => hide(w)], [w.max ? "square-multiple" : "maximize", () => (w.max = !w.max)], ["dismiss", () => close(w)]].forEach(([n, f], i) => {
      const X = x + ww - bw * (3 - i), hot = zone(`w${w.id}b${i}`, X, y, bw, 32, { win: w, click: f });
      g.save(), rr(x, y, ww, h, r), g.clip(), hot && ((g.fillStyle = i === 2 ? "#c42b1c" : t.hover), g.fillRect(X, y, bw, 32)), g.restore();
      glyph(n, X + bw / 2 - 7, y + 9, 14, hot && i === 2 ? "#fff" : t.text);
    });
    g.save(), rr(x, y, ww, h, r), g.clip();
    a.draw(w, x, a.bare ? y : y + 34, ww, a.bare ? h : h - 34, "x" + w.id);
    g.restore();
    r && stroke(x, y, ww, h, r, on ? "rgba(140,140,140,.45)" : "rgba(120,120,120,.28)");
    // corner to resize
    if (!w.max && !small) zone("wr" + w.id, x + ww - 14, y + h - 14, 14, 14, { win: w, cursor: "nwse-resize", drag: (dx, dy) => ((w.w = clamp(w.w + dx, 300, W)), (w.h = clamp(w.h + dy, 220, area))) });
    g.restore();
  }
  // a list that scrolls; paint gets the top y and returns the bottom y
  function scroller(w, id, x, y, ww, h, key, paint) {
    clip(x, y, ww, h);
    zone(id, x, y, ww, h, { win: w, quiet: true, wheel: (d) => { const v = clamp(w[key] + d, 0, Math.max(0, w[key + "Max"] || 0)); return v !== w[key] && ((w[key] = v), true); } });
    const end = paint(y - (w[key] || 0));
    const full = end + (w[key] || 0) - y, max = Math.max(0, full - h);
    w[key + "Max"] = max;
    if ((w[key] || 0) > max) (w[key] = max), redraw();
    if (max > 1) { const bh = Math.max(24, (h * h) / full); fill(x + ww - 6, y + 2 + ((w[key] || 0) / max) * (h - bh - 4), 3, bh, 2, theme === "dark" ? "rgba(255,255,255,.36)" : "rgba(0,0,0,.36)"); }
    unclip();
  }

  function explorer(w, x, y, ww, h) {
    const id = "ex" + w.id, side = small ? 0 : 176, path = pathOf.get(w.dir) || [w.dir];
    // address row
    const nav = [["arrow-left", w.back.length, () => (w.fwd.push(w.dir), (w.dir = w.back.pop()), (w.sy = 0))], ["arrow-right", w.fwd.length, () => (w.back.push(w.dir), (w.dir = w.fwd.pop()), (w.sy = 0))], ["arrow-up", path.length > 1, () => go(w, path[path.length - 2])]];
    nav.forEach(([n, ok, f], i) => { ok && button(id + "n" + i, x + 8 + i * 34, y + 4, 30, 30, f); glyph(n, x + 15 + i * 34, y + 11, 16, ok ? t.text : "rgba(140,140,140,.6)"); });
    const ax = x + 116, aw = ww - 128;
    fill(ax, y + 4, aw, 30, 4, t.field), stroke(ax, y + 4, aw, 30, 4, t.line);
    clip(ax, y + 4, aw, 30);
    let X = ax + 10;
    path.forEach((d, i) => {
      if (i) glyph("chevron-right", X, y + 13, 12, t.sub), (X += 16);
      font(13);
      const tw = g.measureText(d.name).width + 10;
      button(id + "p" + i, X - 2, y + 8, tw, 22, () => d !== w.dir && go(w, d)), text(d.name, X + 3, y + 23, 13), (X += tw + 2);
    });
    unclip();
    const top = y + 42, H0 = h - 42 - 24;
    (g.fillStyle = t.layer), g.fillRect(x + side, top, ww - side, h - 42), (g.fillStyle = t.line), g.fillRect(x, top, ww, 1);
    if (side) [home, null, desktop, docs, pics, work, contact, null, pc, bin].reduce((Y, d) => {
      if (!d) return (g.fillStyle = t.line), g.fillRect(x + 12, Y + 6, side - 24, 1), Y + 13;
      button(id + "s" + d.name, x + 6, Y, side - 12, 29, () => d !== w.dir && go(w, d), { on: d === w.dir });
      d === w.dir && fill(x + 6, Y + 7, 3, 15, 2, t.accent);
      fileIcon(d, x + 18, Y + 6, 17), text(d.name, x + 44, Y + 19, 13);
      return Y + 30;
    }, top + 8);
    // files
    const items = w.dir.kids, cw = small ? 92 : 104, cols = Math.max(1, Math.floor((ww - side - 16) / cw)), ch = 100;
    scroller(w, id, x + side, top + 1, ww - side, H0, "sy", (Y) => {
      zone(id + "bg", x + side, top, ww - side, H0, { win: w, click: () => (picked = null), wheelOf: id });
      if (!items.length) text("This folder is empty.", x + side + (ww - side) / 2, top + 60, 13, { a: "center", c: t.sub });
      items.forEach((f, i) => {
        const fx = x + side + 8 + (i % cols) * cw, fy = Y + 8 + ((i / cols) | 0) * ch, fid = id + "f" + i;
        const hot = zone(fid, fx, fy, cw - 6, ch - 6, { win: w, click: () => (picked = fid), dbl: () => (f.kids ? go(w, f) : openItem(f)), wheelOf: id, menu: () => ((picked = fid), [["Open", "open", () => (f.kids ? go(w, f) : openItem(f))]]) });
        if (hot || picked === fid) fill(fx, fy, cw - 6, ch - 6, 4, picked === fid ? t.press : t.hover);
        fileIcon(f, fx + (cw - 6) / 2 - 24, fy + 6, 48);
        wrap(f.name, cw - 14, 12).slice(0, 2).forEach((l, j) => text(l.s.trim(), fx + (cw - 6) / 2, fy + 69 + j * 15, 12, { a: "center", max: cw - 10 }));
      });
      return Y + 16 + Math.ceil(items.length / cols) * ch;
    });
    text(`${items.length} item${items.length === 1 ? "" : "s"}`, x + side + 12, y + h - 8, 12, { c: t.sub });
  }

  function edge(w, x, y, ww, h) {
    const id = "ed" + w.id, tab = w.tabs[w.tab], p = projects[tab.p], n = w.tabs.length, room = ww - (small ? 150 : 200), tw = Math.min(190, room / n - 2);
    (g.fillStyle = theme === "dark" ? "rgba(20,20,22,.5)" : "rgba(205,212,222,.5)"), g.fillRect(x, y, ww, 38);
    w.tabs.forEach((b, i) => {
      const X = x + 8 + i * (tw + 2), on = i === w.tab, q = projects[b.p];
      const hot = zone(id + "t" + i, X, y + 6, tw, 32, { win: w, click: () => (w.tab = i) });
      (on || hot) && fill(X, y + 6, tw, on ? 36 : 28, [7, 7, on ? 0 : 7, on ? 0 : 7], on ? t.card : t.hover);
      q ? fill(X + 10, y + 15, 14, 14, 4, q.color) : icon("edge", X + 10, y + 15, 14);
      tw > 70 && text(q ? q.name : "New tab", X + 30, y + 26, 12, { max: tw - 56 });
      if (n > 1 && tw > 50) button(id + "x" + i, X + tw - 24, y + 13, 18, 18, () => (w.tabs.splice(i, 1), (w.tab = clamp(w.tab > i || w.tab === w.tabs.length ? w.tab - 1 : w.tab, 0, w.tabs.length - 1)))), glyph("dismiss", X + tw - 20, y + 17, 10);
    });
    const ax = x + 10 + n * (tw + 2);
    n < 5 && (button(id + "+", ax, y + 9, 26, 24, () => (w.tabs.push({ p: -1, y: 0 }), (w.tab = w.tabs.length - 1))), glyph("add", ax + 6, y + 14, 14));
    // address bar
    (g.fillStyle = t.card), g.fillRect(x, y + 38, ww, 40);
    p && button(id + "b", x + 8, y + 43, 30, 30, () => ((tab.p = -1), (tab.y = 0))), glyph("arrow-left", x + 15, y + 50, 16, p ? t.text : "rgba(140,140,140,.6)");
    button(id + "r", x + 40, y + 43, 30, 30, () => (tab.y = 0)), glyph("arrow-clockwise", x + 47, y + 50, 16);
    const bw = ww - 84 - (p ? 128 : 0);
    fill(x + 76, y + 44, bw, 28, 14, theme === "dark" ? "#1f1f1f" : "#f1f1f1");
    glyph(p ? "lock-closed" : "search", x + 86, y + 51, 14, t.sub), text(p ? p.url.replace(/^https:\/\//, "").replace(/\/$/, "") : "Search or enter web address", x + 108, y + 63, 13, { c: p ? t.text : t.sub, max: bw - 44 });
    if (p) button(id + "open", x + ww - 122, y + 44, 114, 28, () => open(p.url), { r: 14, c: t.accent }), glyph("open", x + ww - 112, y + 51, 14, t.onAccent), text("Open live", x + ww - 92, y + 63, 13, { w: 600, c: t.onAccent });
    const top = y + 78, H0 = h - 78;
    (g.fillStyle = p ? "#fff" : theme === "dark" ? "#1b1f27" : "#eef3fa"), g.fillRect(x, top, ww, H0);
    scroller(tab, id + "pg", x, top, ww, H0, "y", (Y) => {
      if (!p) return tabHome(w, id, x, Y, ww);
      zone(id + "page", x, top, ww, H0, { win: w, click: () => open(p.url), cursor: "pointer", wheelOf: id + "pg" });
      const list = p.site ? [...Array(p.site.wide[0]).keys()].map((i) => [`work/site-${p.site.name}-d${i}.webp`, 822 / 1664, i === p.site.wide[0] - 1 ? p.site.wide[1] : 1]) : [["work/mirror-1.webp", 2 / 3, 1], ["work/mirror-2.webp", 2 / 3, 1]];
      for (const [f, ratio, part] of list) {
        const ih = ww * ratio * part;
        if (Y < top + H0 + 200 && Y + ih > top - 200) { const i = asset(f); i ? g.drawImage(i, 0, 0, i.width, Math.min(i.height, i.width * ratio * part), x, Y, ww, ih + 0.5) : ((g.fillStyle = "#e9edf2"), g.fillRect(x, Y, ww, ih)); }
        Y += ih;
      }
      return Y;
    });
  }
  function tabHome(w, id, x, Y, ww) {
    text("Projects by " + person.name[0], x + ww / 2, Y + 46, small ? 20 : 26, { w: 600, a: "center" });
    text("Pick one to open it in this tab", x + ww / 2, Y + 70, 13.5, { a: "center", c: t.sub });
    const cols = small ? 2 : ww > 700 ? 3 : 2, gap = 14, cw = Math.min(250, (ww - 40 - gap * (cols - 1)) / cols), x0 = x + (ww - cw * cols - gap * (cols - 1)) / 2, ph = cw * 0.5, ch = ph + 54;
    projects.forEach((p, i) => {
      const X = x0 + (i % cols) * (cw + gap), y = Y + 92 + ((i / cols) | 0) * (ch + gap), pic = asset(shots(p)[0]);
      const hot = zone(id + "h" + i, X, y, cw, ch, { win: w, click: () => browse(i), wheelOf: id + "pg" });
      fill(X, y, cw, ch, 8, t.card), g.save(), rr(X, y, cw, ph, [8, 8, 0, 0]), g.clip(), (g.fillStyle = p.color), g.fillRect(X, y, cw, ph), pic && cover(pic, X, y, cw, ph), g.restore();
      text(p.name, X + 12, y + ph + 22, 14, { w: 600, max: cw - 24 }), text(p.intro, X + 12, y + ph + 41, 12, { c: t.sub, max: cw - 24 });
      stroke(X, y, cw, ch, 8, hot ? t.accent : t.line, hot ? 2 : 1);
    });
    return Y + 92 + Math.ceil(projects.length / cols) * (ch + gap) + 12;
  }

  function notepad(w, x, y, ww, h) {
    const id = "np" + w.id, size = 14, lh = 21, top = y + 6, H0 = h - 34;
    (g.fillStyle = t.layer), g.fillRect(x, y, ww, h);
    let rows;
    scroller(w, id, x, top, ww, H0, "sy", (Y) => {
      rows = wrap(w.text, ww - 36, size);
      zone(id + "t", x, top, ww, H0, { win: w, cursor: "text", wheelOf: id, press: (p) => {
        const r = rows[clamp(Math.floor((p.y - Y - 6) / lh), 0, rows.length - 1)];
        font(size);
        let n = 0;
        while (n < r.s.length && g.measureText(r.s.slice(0, n + 1)).width < p.x - x - 14) n++;
        (w.at = r.at + n), (blink = 1);
      } });
      rows.forEach((r, i) => {
        const b = Y + 22 + i * lh;
        b > top - 20 && b < top + H0 + 20 && text(r.s, x + 16, b, size);
        const next = rows[i + 1];
        if (focus === w && blink && live && w.at >= r.at && (!next || w.at < next.at)) font(size), (g.fillStyle = t.text), g.fillRect(x + 16 + g.measureText(r.s.slice(0, w.at - r.at)).width, b - 14, 1.2, 18);
      });
      return Y + rows.length * lh + 20;
    });
    w.see = () => { const i = rows.findLastIndex((r) => r.at <= w.at), a = i * lh; if (a < w.sy) w.sy = a; else if (a + lh + 14 > w.sy + H0) w.sy = a + lh + 14 - H0; };
    (g.fillStyle = t.win), g.fillRect(x, y + h - 26, ww, 26), (g.fillStyle = t.line), g.fillRect(x, y + h - 26, ww, 1);
    text(`${w.text.length} characters`, x + 14, y + h - 9, 12, { c: t.sub }), ww > 330 && text("100%    Windows (CRLF)    UTF-8", x + ww - 14, y + h - 9, 12, { a: "right", c: t.sub });
  }
  function typeNote(w, e) {
    const put = (s) => ((w.text = w.text.slice(0, w.at) + s + w.text.slice(w.at)), (w.at += s.length), (w.dirty = true));
    const n = w.text.length, k0 = e.key;
    if (k0.length === 1) put(k0);
    else if (k0 === "Enter") put("\n");
    else if (k0 === "Tab") put("    ");
    else if (k0 === "Backspace") w.at && ((w.text = w.text.slice(0, w.at - 1) + w.text.slice(w.at)), w.at--, (w.dirty = true));
    else if (k0 === "Delete") (w.text = w.text.slice(0, w.at) + w.text.slice(w.at + 1)), (w.dirty = true);
    else if (k0 === "ArrowLeft") w.at = Math.max(0, w.at - 1);
    else if (k0 === "ArrowRight") w.at = Math.min(n, w.at + 1);
    else if (k0 === "Home") w.at = w.text.lastIndexOf("\n", w.at - 1) + 1;
    else if (k0 === "End") { const i = w.text.indexOf("\n", w.at); w.at = i < 0 ? n : i; }
    else if (k0 === "ArrowUp" || k0 === "ArrowDown") {
      const a = w.text.lastIndexOf("\n", w.at - 1) + 1, col = w.at - a;
      if (k0 === "ArrowUp") { if (a) { const b = w.text.lastIndexOf("\n", a - 2) + 1; w.at = Math.min(b + col, a - 1); } }
      else { const b = w.text.indexOf("\n", w.at); if (b >= 0) { const c = w.text.indexOf("\n", b + 1); w.at = Math.min(b + 1 + col, c < 0 ? n : c); } }
    } else return false;
    blink = 1;
    draw(), w.see?.();
    return true;
  }

  function photos(w, x, y, ww, h) {
    const f = w.list[w.i], i = asset(f), id = "ph" + w.id, n = WALLS.findIndex((v) => v[1] === f), H0 = h - 46;
    (g.fillStyle = theme === "dark" ? "#1a1a1a" : "#eaeaea"), g.fillRect(x, y, ww, h);
    if (i) { const s = Math.min((ww - 24) / i.width, (H0 - 16) / i.height), a = i.width * s, b = i.height * s; g.drawImage(i, x + (ww - a) / 2, y + (H0 - b) / 2, a, b); }
    const step = (d) => (w.i = (w.i + d + w.list.length) % w.list.length);
    [["chevron-left", x + 10, -1], ["chevron-right", x + ww - 46, 1]].forEach(([a, X, d]) => (button(id + d, X, y + H0 / 2 - 18, 36, 36, () => step(d), { r: 18, c: "rgba(0,0,0,.45)" }), glyph(a, X + 9, y + H0 / 2 - 9, 18, "#fff")));
    text(`${w.i + 1} of ${w.list.length}`, x + 16, y + h - 17, 13, { c: t.sub });
    if (n >= 0) { const on = n === wall; button(id + "set", x + ww - 184, y + h - 38, 172, 30, () => setWall(n), { c: t.card }), glyph(on ? "checkmark" : "image", x + ww - 174, y + h - 31, 16), text(on ? "On the desktop" : "Set as background", x + ww - 150, y + h - 18, 13); }
  }

  function terminal(w, x, y, ww, h) {
    const id = "te" + w.id, lh = 19, H0 = h - (touch ? 40 : 0);
    (g.fillStyle = "#0c0c0c"), g.fillRect(x, y, ww, h);
    scroller(w, id, x, y, ww, H0, "sy", (Y) => {
      Y += 20;
      for (const l of w.lines) for (const r of wrap(l || " ", ww - 28, 13.5, 400, true)) text(r.s, x + 12, Y, 13.5, { c: "#e6e6e6", mono: true }), (Y += lh);
      const pre = small ? "PS> " : `PS C:\\Users\\${person.name[0]}> `, a = text(pre, x + 12, Y, 13.5, { c: "#f3f3a5", mono: true }), b = text(w.input, x + 12 + a, Y, 13.5, { c: "#fff", mono: true });
      if (blink && focus === w && live) (g.fillStyle = "#fff"), g.fillRect(x + 12 + a + b + 1, Y - 12, 7, 15);
      return Y + 12;
    });
    w.end && ((w.sy = w.syMax), (w.end = false), redraw());
    if (touch) ["help", "projects", "skills", "contact", "cls"].reduce((X, c) => { font(13); const cw = g.measureText(c).width + 22; button(id + c, X, y + h - 35, cw, 28, () => run(w, c), { r: 14, c: "rgba(255,255,255,.14)" }), text(c, X + 11, y + h - 16, 13, { c: "#fff" }); return X + cw + 6; }, x + 8);
  }
  function typeTerminal(w, e) {
    if (e.key.length === 1) w.input += e.key;
    else if (e.key === "Backspace") w.input = w.input.slice(0, -1);
    else if (e.key === "Enter") run(w, w.input);
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") (w.n = clamp(w.n + (e.key === "ArrowUp" ? -1 : 1), 0, w.past.length)), (w.input = w.past[w.n] || "");
    else if (e.key === "Tab") w.input = Object.keys(COMMANDS).find((c) => c.startsWith(w.input)) || w.input;
    else return false;
    (w.end = true), (blink = 1);
    return true;
  }
  const COMMANDS = {
    help: () => ["about      who I am", "skills     what I work with", "projects   my projects (open 1 opens the first)", "experience what I have done", "contact    where to find me", "resume     opens my CV", "date, whoami, dir, cls, lock, exit"],
    about: () => [bio.text],
    whoami: () => [`desk\\${person.name[0].toLowerCase()} · ${person.fields[0][1]}`],
    skills: () => tools.map(([a, b]) => `${a.padEnd(18)}${b}`),
    projects: () => projects.map((p, i) => `${i + 1}. ${p.name}: ${p.intro}`),
    experience: () => sheets[0].entries.concat(sheets[1].entries).map((e) => [e.name, e.role, e.when].filter(Boolean).join(" · ")),
    contact: () => links.map((l) => `${l.app.padEnd(10)}${l.url.replace(/^mailto:|^https:\/\/(www\.)?/, "")}`),
    resume: () => (open(url(cv)), ["Opening Resume.pdf"]),
    date: () => [new Date().toString().replace(/ \(.*/, "")],
    dir: () => desktop.kids.map((f) => (f.kids ? "d----  " : "-a---  ") + f.name),
  };
  function run(w, raw) {
    const s = raw.trim(), [c, ...arg] = s.toLowerCase().split(/\s+/);
    w.lines.push(`PS> ${raw}`), (w.input = ""), s && w.past.push(s), (w.n = w.past.length), (w.end = true);
    if (!c) return;
    if (c === "cls" || c === "clear") return void (w.lines = []);
    if (c === "exit") return close(w);
    if (c === "lock") return lock();
    if (c === "open" && projects[arg[0] - 1]) return w.lines.push("Opening " + projects[arg[0] - 1].name, ""), browse(arg[0] - 1);
    const f = Object.hasOwn(COMMANDS, c === "ls" ? "dir" : c) && COMMANDS[c === "ls" ? "dir" : c];
    w.lines.push(...(f ? f() : [`${c} : The term '${c}' is not recognized. Type help.`]), "");
    w.lines.splice(0, Math.max(0, w.lines.length - 200));
  }

  const round = (v) => (Number.isFinite(v) ? String(+v.toPrecision(12)) : "Cannot divide by zero");
  function press(w, b) {
    const math = (a, o, c) => (o === "+" ? a + c : o === "−" ? a - c : o === "×" ? a * c : c === 0 ? NaN : a / c), v = +w.show;
    if (/^\d$/.test(b)) (w.show = w.fresh || w.show === "0" ? b : w.show.length < 14 ? w.show + b : w.show), (w.fresh = false);
    else if (b === ".") w.fresh ? ((w.show = "0."), (w.fresh = false)) : w.show.includes(".") || (w.show += ".");
    else if (b === "C") Object.assign(w, { show: "0", a: null, op: null, fresh: true, line: "" });
    else if (b === "⌫") w.fresh || (w.show = w.show.length > 1 ? w.show.slice(0, -1) : "0");
    else if (b === "±") w.show = round(-v || 0);
    else if (b === "%") w.show = round(v / 100);
    else if (b === "√") (w.line = `√(${w.show})`), (w.show = v < 0 ? "Invalid input" : round(Math.sqrt(v))), (w.fresh = true);
    else if (b === "=") w.op && ((w.line = `${round(w.a)} ${w.op} ${w.show} =`), (w.show = round(math(w.a, w.op, v))), (w.op = null), (w.fresh = true));
    else {
      if (w.op && !w.fresh) w.show = round(math(w.a, w.op, v));
      Number.isFinite(+w.show) ? ((w.a = +w.show), (w.op = b), (w.line = `${w.show} ${b}`)) : (w.op = null);
      w.fresh = true;
    }
    redraw();
  }
  function calculator(w, x, y, ww, h) {
    text(w.line, x + ww - 16, y + 24, 13, { a: "right", c: t.sub, max: ww - 30 });
    font(40, 600);
    text(w.show, x + ww - 14, y + 70, Math.min(40, (40 * (ww - 28)) / g.measureText(w.show).width), { w: 600, a: "right" });
    const keys = ["%", "√", "C", "⌫", "7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "±", "0", ".", "+", "="], top = y + 86, rows = 6, bw = (ww - 14) / 4, bh = (h - 92) / rows;
    keys.forEach((b, i) => {
      const eq = b === "=", X = x + 5 + (eq ? 0 : (i % 4) * bw), Y = top + ((i / 4) | 0) * bh;
      button(`ca${w.id}${b}`, X, Y, (eq ? bw * 4 : bw) - 3, bh - 3, () => press(w, b), { r: 5, c: eq ? t.accent : /[\d.±]/.test(b) ? t.card : t.layer });
      text(b, X + (eq ? bw * 2 : bw / 2) - 1, Y + bh / 2 + 5, 17, { a: "center", c: eq ? t.onAccent : t.text, w: /\d/.test(b) ? 600 : 400 });
    });
  }

  const js = (v) => JSON.stringify(v, null, 2).replace(/"(\w+)":/g, "$1:");
  const CODE = [
    ["content.ts", "ts", `// who is behind this desk\nexport const me = ${js({ name, work: person.fields[0][1], based: person.fields[2][1], tagline: person.tagline })};\n\nexport const tools = ${js(Object.fromEntries(tools.map(([a, b]) => [a.replace(/\W+(\w)/g, (_, c) => c.toUpperCase()), b.split(/,\s*/)])))};\n`],
    ["projects.ts", "ts", `export const projects = ${js(projects.map((p) => ({ name: p.name, url: p.url, tools: p.tools })))};\n`],
    ["README.md", "md", `# anm-portfolio\n\nAn interactive 3D desk.\n\n- the lamp has a real switch\n- the laptop shows my projects\n- the folder holds my experience\n- the big monitor is locked, but you are in\n`],
  ];
  const INK = { key: "#569cd6", str: "#ce9178", com: "#6a9955", prop: "#9cdcfe", plain: "#d4d4d4" };
  function vscode(w, x, y, ww, h) {
    const id = "vs" + w.id, bar = small ? 0 : 44, side = small ? 0 : 170, X = x + bar + side, top = y + 34, lh = 19.5, [file, kind, code] = CODE[w.file];
    (g.fillStyle = "#1f1f1f"), g.fillRect(x, y, ww, h), (g.fillStyle = "#181818"), g.fillRect(x, y, bar + side, h);
    if (bar) ["document", "search", "branch-fork", "apps"].forEach((n, i) => glyph(n, x + 12, y + 14 + i * 40, 20, i ? "#868686" : "#fff")), fill(x, y + 10, 2, 28, 0, "#0078d4");
    if (side) {
      text("EXPLORER", x + bar + 14, y + 24, 11, { c: "#ccc" }), text("⌄ ANM-PORTFOLIO", x + bar + 10, y + 50, 11, { c: "#ccc", w: 600 });
      CODE.forEach(([n, ic], i) => { const Y = y + 58 + i * 25; button(id + "f" + i, x + bar + 4, Y, side - 8, 24, () => ((w.file = i), (w.sy = 0)), { c: i === w.file ? "#37373d" : null, hoverC: "#2a2d2e" }), icon(ic, x + bar + 20, Y + 4, 16), text(n, x + bar + 42, Y + 17, 13, { c: "#ccc" }); });
    }
    CODE.reduce((T, [n, ic], i) => { font(13); const tw = g.measureText(n).width + 44; zone(id + "t" + i, T, y, tw, 34, { win: w, click: () => ((w.file = i), (w.sy = 0)) }); (g.fillStyle = i === w.file ? "#1f1f1f" : "#181818"), g.fillRect(T, y, tw, 34); if (i === w.file) (g.fillStyle = "#0078d4"), g.fillRect(T, y, tw, 1.5); icon(ic, T + 10, y + 9, 16), text(n, T + 32, y + 22, 13, { c: i === w.file ? "#fff" : "#9d9d9d" }); return T + tw + 1; }, X);
    scroller(w, id, X, top, x + ww - X, h - 34 - 22, "sy", (Y) => {
      Y += 20;
      font(13, 400, true);
      const cw = g.measureText("0").width;
      code.split("\n").forEach((l, i) => {
        if (Y > top - 20 && Y < y + h + 20) {
          text(String(i + 1), X + 34, Y, 13, { a: "right", c: "#6e7681", mono: true });
          let at = 0;
          const bits = kind === "md" ? [[l, l[0] === "#" ? INK.key : INK.plain]] : (l.match(/\/\/.*|"(?:[^"\\]|\\.)*"|\b(?:export|const)\b|\w+(?=:)|[^"\w/]+|\w+|./g) || []).map((b) => [b, b.startsWith("//") ? INK.com : b[0] === '"' ? INK.str : /^(export|const)$/.test(b) ? INK.key : /^\w+$/.test(b) ? INK.prop : INK.plain]);
          for (const [b, c] of bits) text(b, X + 50 + at * cw, Y, 13, { c, mono: true }), (at += b.length);
        }
        Y += lh;
      });
      return Y;
    });
    (g.fillStyle = "#0078d4"), g.fillRect(x, y + h - 22, ww, 22), text("main", x + 28, y + h - 7, 12, { c: "#fff" }), glyph("branch-fork", x + 10, y + h - 18, 13, "#fff"), text(kind === "ts" ? "TypeScript" : "Markdown", x + ww - 14, y + h - 7, 12, { a: "right", c: "#fff" });
  }

  const PAGES = [["System", "laptop"], ["Personalization", "paint-brush"], ["Accounts", "person"], ["Windows Update", "arrow-sync"], ["About", "info"]];
  function settings(w, x, y, ww, h) {
    const id = "st" + w.id, side = small ? 48 : 204;
    if (!small) face(x + 34, y + 28, 19), text(name, x + 62, y + 25, 13.5, { w: 600, max: side - 70 }), text("Local account", x + 62, y + 42, 12, { c: t.sub });
    PAGES.forEach(([n, ic], i) => {
      const Y = y + (small ? 6 : 62) + i * 38, on = n === w.page;
      button(id + n, x + 6, Y, side - 12, 34, () => ((w.page = n), (w.sy = 0)), { on }), on && fill(x + 6, Y + 9, 3, 16, 2, t.accent), glyph(ic, x + 16, Y + 8, 18), small || text(n, x + 46, Y + 22, 13.5);
    });
    const X = x + side + 10, cw = ww - side - 26;
    const row = (Y, ic, a, b, right) => { fill(X, Y, cw, 58, 5, t.card), stroke(X, Y, cw, 58, 5, t.line), glyph(ic, X + 14, Y + 19, 20), text(a, X + 46, Y + (b ? 26 : 35), 14, { max: cw - 120 }), b && text(b, X + 46, Y + 44, 12, { c: t.sub, max: cw - (right ? 120 : 60) }), right?.(X + cw, Y + 29); return Y + 62; };
    const toggle = (key, on, f) => (R, cy) => { zone(id + key, R - 62, cy - 16, 56, 32, { win: w, click: f, cursor: "pointer" }), on ? fill(R - 54, cy - 10, 40, 20, 10, t.accent) : stroke(R - 54, cy - 10, 40, 20, 10, t.sub), g.beginPath(), g.arc(on ? R - 24 : R - 44, cy, 6.5, 0, 7), (g.fillStyle = on ? t.onAccent : t.sub), g.fill(); };
    scroller(w, id, X, y, cw + 14, h, "sy", (Y) => {
      text(w.page, X, Y + 30, small ? 21 : 26, { w: 600 }), (Y += 46);
      if (w.page === "System") {
        Y = row(Y, "weather-moon", "Night light", "Warmer colors for the evening", toggle("nl", night, () => (night = !night)));
        Y = row(Y, "speaker-2", "Sound", `Volume ${volume}%`);
        Y = row(Y, "power", "Power", "Lock the screen", (R, cy) => (button(id + "lk", R - 84, cy - 15, 72, 30, lock, { c: t.accent }), text("Lock", R - 48, cy + 5, 13.5, { a: "center", w: 600, c: t.onAccent })));
        Y = row(Y, "info", "About", "Windows 11 Pro, version 26H2", (R, cy) => (button(id + "ab", R - 44, cy - 15, 32, 30, () => (w.page = "About")), glyph("chevron-right", R - 36, cy - 8, 16)));
      } else if (w.page === "Personalization") {
        Y = row(Y, "dark-theme", "Dark mode", "", toggle("dm", theme === "dark", flip));
        text("Background", X, Y + 26, 15, { w: 600 }), (Y += 38);
        const cols = small ? 2 : 3, tw = (cw - 10 * (cols - 1)) / cols, th = tw * 0.5;
        WALLS.forEach(([n, f], i) => {
          const bx = X + (i % cols) * (tw + 10), by = Y + ((i / cols) | 0) * (th + 32), pic = asset(thumb(f)), hot = zone(id + "w" + i, bx, by, tw, th, { win: w, click: () => setWall(i), cursor: "pointer", wheelOf: id });
          g.save(), rr(bx, by, tw, th, 6), g.clip(), pic && cover(pic, bx, by, tw, th), g.restore(), stroke(bx, by, tw, th, 6, i === wall || hot ? t.accent : t.line, i === wall ? 3 : 1.5), text(n, bx + 2, by + th + 18, 12.5, { c: t.sub });
        });
        Y += Math.ceil(WALLS.length / cols) * (th + 32) + 6;
      } else if (w.page === "Accounts") {
        fill(X, Y, cw, 98, 6, t.card), face(X + 52, Y + 49, 34), text(name, X + 102, Y + 44, 18, { w: 600, max: cw - 112 }), text(person.fields[0][1], X + 102, Y + 66, 13, { c: t.sub, max: cw - 112 }), (Y += 104);
        for (const l of links) { const f = contact.kids.find((c) => c.name === l.app), hot = zone(id + l.app, X, Y, cw, 50, { win: w, click: () => open(l.url), cursor: "pointer", wheelOf: id }); fill(X, Y, cw, 50, 5, t.card), hot && fill(X, Y, cw, 50, 5, t.hover); if (theme === "dark" && /github|^x$/.test(f.icon)) fill(X + 13, Y + 12, 26, 26, 13, "#fff"); icon(f.icon, X + 16, Y + 15, 20), text(l.app, X + 52, Y + 30, 14), text(l.title, X + cw - 40, Y + 30, 12.5, { a: "right", c: t.sub, max: cw - 150 }), glyph("open", X + cw - 28, Y + 18, 14, t.sub), (Y += 54); }
      } else if (w.page === "Windows Update") {
        const checking = w.check > 0;
        checking ? dots(X + 24, Y + 28, 14, t.accent) : glyph("checkmark-circle", X + 2, Y + 4, 46, t.good);
        text(checking ? "Checking for updates" : "You're up to date", X + 62, Y + 26, 18, { w: 600 }), text(checking ? "One moment" : w.done ? "Last checked: just now" : "Windows 11, version 26H2 is installed", X + 62, Y + 46, 12.5, { c: t.sub, max: cw - 64 }), (Y += 66);
        checking || (button(id + "ch", X, Y, 150, 32, () => ((w.check = 1), animate(1900, () => {}, () => ((w.check = 0), (w.done = true)))), { c: t.accent }), text("Check for updates", X + 75, Y + 21, 13.5, { a: "center", w: 600, c: t.onAccent })), (Y += 44);
      } else {
        for (const [a, list] of [["Device specifications", [["Device name", "ANM-DESK"], ["Owner", name], ["Role", person.fields[0][1]], ["Location", person.fields[2][1]]]], ["Windows specifications", [["Edition", "Windows 11 Pro"], ["Version", "26H2"], ["OS build", "26300"], ["Note", "A drawing of Windows for this portfolio, not made by Microsoft"]]]]) {
          const lines = list.map(([q, v]) => [q, wrap(v, cw - 160, 13)]), H1 = 42 + lines.reduce((s, l) => s + 6 + l[1].length * 18, 0) + 8;
          fill(X, Y, cw, H1, 6, t.card), text(a, X + 16, Y + 26, 14.5, { w: 600 });
          lines.reduce((yy, [q, v]) => (text(q, X + 16, yy, 13, { c: t.sub }), v.forEach((l, j) => text(l.s, X + 140, yy + j * 18, 13)), yy + 6 + v.length * 18), Y + 54), (Y += H1 + 8);
        }
      }
      return Y + 12;
    });
  }
  const flip = () => ((theme = theme === "dark" ? "light" : "dark"), (t = THEMES[theme]));

  // --- taskbar, Start and flyouts
  function drawBar() {
    const y = H - BAR;
    glass(0, y, W, BAR, 0, t.bar), (g.fillStyle = t.line), g.fillRect(0, y, W, 1);
    zone("bar", 0, y, W, BAR, { menu: () => [["Taskbar settings", "settings", () => launch("settings", { page: "Personalization" })]] });
    const ids = [...pins(), ...wins.map((w) => w.app).filter((a, i, l) => !pins().includes(a) && l.indexOf(a) === i)];
    const box = small ? 0 : 196, st = 42, total = st + box + ids.length * st + (box ? 6 : 0);
    let x = tall ? S.x + 6 : Math.round((W - total) / 2);
    button("start", x, y + 4, 40, 40, () => { const v = !start; closeAll(), (start = v); }, { on: start }), icon("start", x + 9, y + 13, 22), (x += st);
    if (box) {
      const hot = zone("search", x + 2, y + 8, box - 6, 32, { click: () => ((flyout = ctx = null), (start = true)), cursor: "text" });
      fill(x + 2, y + 8, box - 6, 32, 16, hot ? t.press : t.hover), stroke(x + 2, y + 8, box - 6, 32, 16, t.line), glyph("search", x + 14, y + 16, 16), text("Search", x + 38, y + 29, 13.5, { c: t.sub }), (x += box + 4);
    }
    for (const a of ids) {
      const list = wins.filter((w) => w.app === a), on = focus?.app === a && !focus.min;
      button("tb" + a, x, y + 4, 40, 40, () => { closeAll(); const w = last(list); !w ? launch(a) : on ? hide(focus) : front(w); }, { on }), icon(APPS[a].icon, x + 8, y + 12, 24);
      if (list.length) fill(x + (on ? 12 : 17), y + 42, on ? 16 : 6, 3, 1.5, on ? t.accent : t.sub);
      x += st;
    }
    // clock and signs
    const R = S.x + S.w - 8, d = new Date(), date = d.toLocaleDateString("en-GB");
    if (tall) {
      button("clk", R - 62, y + 4, 62, 40, () => toggleFly("cal"), { on: flyout === "cal" }), text(clock(), R - 8, y + 21, 12, { a: "right" }), text(date.slice(0, 5), R - 8, y + 36, 12, { a: "right" });
      button("qs", R - 104, y + 4, 38, 40, () => toggleFly("quick"), { on: flyout === "quick" }), glyph(quick.wifi ? "wifi-1" : "airplane", R - 93, y + 16, 16);
    } else {
      button("clk", R - 112, y + 4, 112, 40, () => toggleFly("cal"), { on: flyout === "cal" }), text(clock(), R - 32, y + 21, 12, { a: "right" }), text(date, R - 32, y + 36, 12, { a: "right" }), glyph("alert", R - 24, y + 16, 16);
      button("qs", R - 202, y + 4, 86, 40, () => toggleFly("quick"), { on: flyout === "quick" }), [quick.wifi ? "wifi-1" : "airplane", "speaker-2", "battery-10"].forEach((n, i) => glyph(n, R - 194 + i * 25, y + 16, i === 2 ? 18 : 16));
    }
  }
  const toggleFly = (n) => { const v = flyout === n ? null : n; closeAll(), (flyout = v), (monthShift = 0); };
  function panel(w, h, x = S.x + S.w - w - 10) {
    const y = H - BAR - h - 10;
    shadow(x, y, w, h, 8, 26, 0.4), glass(x, y, w, h, 8, t.menu), stroke(x, y, w, h, 8, t.line), zone("panel", x, y, w, h, {});
    return [x, y];
  }
  function drawStart() {
    const w = Math.min(small ? S.w - 12 : 640, S.w - 12), h = Math.min(small ? 370 : 540, H - BAR - 16), [x, y] = panel(w, h, S.x + (S.w - w) / 2);
    const pad = small ? 14 : 30, foot = 52;
    fill(x + pad, y + 16, w - pad * 2, 32, 16, t.field), stroke(x + pad, y + 16, w - pad * 2, 32, 16, t.line), glyph("search", x + pad + 12, y + 24, 16, t.sub);
    zone("stsearch", x + pad, y + 16, w - pad * 2, 32, { cursor: "text", click: () => {}, types: true });
    startQuery ? text(startQuery, x + pad + 38, y + 37, 14) : text("Search for apps, folders and projects", x + pad + 38, y + 37, 14, { c: t.sub, max: w - pad * 2 - 50 });
    if (blink && live) font(14), (g.fillStyle = t.text), g.fillRect(x + pad + 37 + (startQuery ? g.measureText(startQuery).width : 0), y + 23, 1.2, 18);
    const apps = Object.entries(APPS).map(([id, a]) => ({ name: a.name, icon: a.icon, run: () => launch(id) }));
    const all = [...apps, resume, ...[work, docs, pics, contact].map((d) => ({ ...d, run: () => launch("explorer", { dir: d }), kids: null })), ...projects.map((p, i) => ({ name: p.name, icon: "edge", run: () => browse(i), sub: "Project" }))];
    const st = drawStart.s || (drawStart.s = { y: 0 });
    const act = (f) => () => { closeAll(), f.run(); };
    scroller(st, "stl", x + 4, y + 58, w - 8, h - 58 - foot, "y", (Y) => {
      const q = startQuery.trim().toLowerCase();
      const rows = (list, Y) => { list.forEach((f, i) => { const by = Y + i * 40; button("sr" + f.name + i, x + pad - 8, by, w - pad * 2 + 16, 38, act(f), { on: q && !i }), fileIcon(f, x + pad, by + 7, 24), text(f.name, x + pad + 36, by + 24, 14, { max: w - pad * 2 - 120 }), text(f.sub || (APPS.explorer && f.kind) || "App", x + w - pad, by + 24, 12, { a: "right", c: t.sub }); }); return Y + list.length * 40; };
      if (q) {
        const list = all.filter((f) => f.name.toLowerCase().includes(q));
        drawStart.first = list[0] && act(list[0]);
        if (!list.length) text(`Nothing found for "${startQuery}"`, x + pad, Y + 30, 14, { c: t.sub });
        return rows(list, Y + 4) + 8;
      }
      drawStart.first = null;
      const tiles = (title, list, Y, cols) => {
        text(title, x + pad, Y + 22, 14, { w: 600 });
        const cw = (w - pad * 2 + 16) / cols;
        list.forEach((f, i) => { const bx = x + pad - 8 + (i % cols) * cw, by = Y + 32 + ((i / cols) | 0) * 78; button("st" + title + i, bx, by, cw - 2, 76, act(f)), fileIcon(f, bx + cw / 2 - 17, by + 10, 32), text(f.name.replace("Visual Studio Code", "VS Code").replace("Microsoft ", ""), bx + cw / 2, by + 62, 12, { a: "center", max: cw - 8 }); });
        return Y + 38 + Math.ceil(list.length / cols) * 78;
      };
      const cols = small ? 4 : 6;
      Y = tiles("Pinned", [...apps, ...all.slice(apps.length, apps.length + 3)], Y, cols);
      return tiles("Projects", projects.map((p, i) => ({ name: p.name, icon: "link", thumb: shots(p)[0], run: () => browse(i) })), Y + 4, cols);
    });
    (g.fillStyle = t.line), g.fillRect(x, y + h - foot, w, 1);
    button("stme", x + pad - 8, y + h - 46, Math.min(220, w - 110), 40, act({ run: () => launch("settings", { page: "Accounts" }) })), face(x + pad + 12, y + h - 26, 14), text(name, x + pad + 36, y + h - 21, 13, { max: 160 });
    button("stpw", x + w - pad - 32, y + h - 46, 40, 40, () => (ctx = { x: x + w - 200, y: y + h - 160, items: [["Lock", "lock-closed", lock], ["Restart", "arrow-clockwise", restart]] })), glyph("power", x + w - pad - 21, y + h - 35, 18);
  }
  function drawCalendar() {
    const [x, y] = panel(Math.min(310, S.w - 12), 366), w = Math.min(310, S.w - 12), n = new Date(), m = new Date(n.getFullYear(), n.getMonth() + monthShift, 1);
    text(longDate(), x + 18, y + 32, 15, { w: 600 }), (g.fillStyle = t.line), g.fillRect(x, y + 48, w, 1);
    text(m.toLocaleDateString("en-US", { month: "long", year: "numeric" }), x + 18, y + 78, 14, { w: 600 });
    button("cu", x + w - 76, y + 60, 28, 28, () => monthShift--), glyph("chevron-up", x + w - 69, y + 67, 14), button("cd", x + w - 44, y + 60, 28, 28, () => monthShift++), glyph("chevron-down", x + w - 37, y + 67, 14);
    const cw = (w - 24) / 7, first = (m.getDay() + 6) % 7;
    "Mo Tu We Th Fr Sa Su".split(" ").forEach((d, i) => text(d, x + 12 + cw * (i + 0.5), y + 112, 12, { a: "center", w: 600 }));
    for (let i = 0; i < 42; i++) {
      const d = new Date(m.getFullYear(), m.getMonth(), 1 - first + i), today = d.toDateString() === n.toDateString(), cx = x + 12 + cw * ((i % 7) + 0.5), cy = y + 138 + ((i / 7) | 0) * 38;
      today && (g.beginPath(), g.arc(cx, cy, 16, 0, 7), (g.fillStyle = t.accent), g.fill());
      text(String(d.getDate()), cx, cy + 5, 13, { a: "center", c: today ? t.onAccent : d.getMonth() === m.getMonth() ? t.text : "rgba(140,140,140,.75)" });
    }
  }
  const quick = { wifi: true, bt: true, plane: false, eco: false };
  function drawQuick() {
    const w = Math.min(330, S.w - 12), [x, y] = panel(w, 296), bw = (w - 48) / 3;
    [["wifi-1", "Wi-Fi", quick.wifi, () => (quick.wifi = !quick.wifi)], ["bluetooth", "Bluetooth", quick.bt, () => (quick.bt = !quick.bt)], ["airplane", "Flight mode", quick.plane, () => ((quick.plane = !quick.plane), (quick.wifi = quick.bt = !quick.plane))], ["leaf-two", "Energy saver", quick.eco, () => (quick.eco = !quick.eco)], ["weather-moon", "Night light", night, () => (night = !night)], ["dark-theme", "Dark mode", theme === "dark", flip]].forEach(([ic, n, on, f], i) => {
      const X = x + 16 + (i % 3) * (bw + 8), Y = y + 16 + ((i / 3) | 0) * 78;
      button("qk" + i, X, Y, bw, 46, f, { r: 5, c: on ? t.accent : t.card }), on || stroke(X, Y, bw, 46, 5, t.line), glyph(ic, X + bw / 2 - 9, Y + 14, 18, on ? t.onAccent : t.text), text(n, X + bw / 2, Y + 63, 12, { a: "center" });
    });
    [["weather-sunny", 1 - dim, (v) => (dim = 1 - v)], ["speaker-2", volume / 100, (v) => (volume = Math.round(v * 100))]].forEach(([ic, v, set], i) => {
      const Y = y + 192 + i * 44, X = x + 52, sw = w - 76;
      glyph(ic === "weather-sunny" ? "lightbulb" : ic, x + 20, Y - 9, 18), fill(X, Y - 2, sw, 4, 2, t.sub), fill(X, Y - 2, sw * v, 4, 2, t.accent), g.beginPath(), g.arc(X + sw * v, Y, 9, 0, 7), (g.fillStyle = theme === "dark" ? "#454545" : "#fff"), g.fill(), g.beginPath(), g.arc(X + sw * v, Y, 5, 0, 7), (g.fillStyle = t.accent), g.fill();
      const f = (p) => set(clamp((p.x - X) / sw, 0, 1));
      zone("ql" + i, X - 10, Y - 16, sw + 20, 32, { press: f, drag: (dx, dy, p) => f(p), cursor: "pointer" });
    });
    text("100%", x + 46, y + 281, 12.5), glyph("battery-10", x + 18, y + 267, 20), button("qset", x + w - 48, y + 262, 34, 30, () => launch("settings", {})), glyph("settings", x + w - 40, y + 268, 18);
  }

  // --- pointer and keys
  const at = (p) => ({ x: p.x / k, y: p.y / k });
  const wheelZone = (p) => { const z = find(p); if (!z) return null; return z.wheel ? z : zones.findLast((v) => v.wheel && inside(v, p) && (!z.wheelOf || v.id === z.wheelOf)); };
  const typing = () => (mode === "lock" ? stage === 1 : start || !!(focus && APPS[focus.app].types));

  return {
    canvas,
    get cursor() { const z = pointer && find(pointer); return z?.cursor || (z && (z.click || z.dbl || z.press) && !/^(desk|w|back)/.test(z.id) ? "pointer" : "default"); },
    get typing() { return typing(); },
    // loads what the desktop shows, so that nothing pops in later
    preload() {
      asset(WALLS[wall][1]), film.want(WALLS[wall][3] || null);
      for (const w of WALLS) asset(w[2] || w[1]);
      asset("photo.webp"), asset("win_folder.webp"), asset("win_bin.webp");
      for (const n of Object.keys(pictures)) image("svg:" + n, () => "data:image/svg+xml," + encodeURIComponent(pictures[n]));
      return Promise.all([...store.values()].map((e) => e.done));
    },
    get locked() { return mode === "lock"; },
    // small: phones get bigger letters; tall: only the middle of the monitor is in view
    fit(s, h, part = 0.42) {
      (small = s), (tall = h), (W = s ? 1000 : 1440), (k = canvas.width / W), (H = canvas.height / k);
      S = h ? { x: (W * (1 - part)) / 2, w: W * part } : s ? { x: 92, w: W - 92 } : { x: 0, w: W }; // a phone on its side has the back button in that corner
      for (const w of wins) (w.w = Math.min(w.w, S.w - 16)), (w.x = clamp(w.x, S.x + 4, S.x + S.w - w.w - 4)), (w.h = Math.min(w.h, H - BAR - 12)), (w.y = clamp(w.y, 0, H - BAR - w.h));
      redraw();
    },
    // someone sat down in front of it, or left
    use(on) {
      (live = on), on || ((hover = pointer = held = null), closeAll(), mode === "lock" && stage === 1 && ((stage = 0), (slide = 0), (pass = ""))), redraw();
    },
    move(p, tap) {
      p = p && at(p);
      if (held && p) {
        const dx = p.x - held.x, dy = p.y - held.y;
        if (held.z.drag) held.z.drag(dx, dy, p), (held.x = p.x), (held.y = p.y), redraw();
        else if (held.tap) this.wheel(-dy * k, true), (held.x = p.x), (held.y = p.y);
        return;
      }
      pointer = p;
      const z = p && !tap ? find(p) : null, id = z ? z.id : null;
      id !== hover && ((hover = id), redraw());
    },
    down(p, tap) {
      p = at(p), (pointer = p);
      const z = find(p);
      if (!z) return;
      held = { z, x: p.x, y: p.y, tap };
      if (z.win && focus !== z.win) front(z.win), closeAll();
      if (z.press) z.press(p), redraw();
    },
    up() { held = null; },
    click(p, tap) {
      p = at(p), (held = null), draw();
      const z = find(p);
      if (!z || stage > 1) return;
      over = z.id;
      if (ctx && !z.id.startsWith("ctx")) (ctx = null), redraw();
      if ((start || flyout) && z.win) closeAll();
      const two = lastClick.id === z.id && now - lastClick.at < 520;
      lastClick = { id: two ? null : z.id, at: now };
      if (z.dbl && (two || (tap && z.click))) z.dbl();
      else z.click?.();
      tap && (hover = null);
      redraw();
    },
    menu(p) {
      if (mode === "lock") return;
      p = at(p);
      const z = find(p);
      if (!z?.menu) return;
      start = false, flyout = null;
      const items = z.menu();
      (ctx = { x: p.x, y: p.y, items }), redraw();
    },
    wheel(d) {
      if (!pointer || mode === "lock") return;
      const z = wheelZone(pointer);
      z && z.wheel(d / k) && redraw();
    },
    // true when the key was used here
    key(e) {
      if (mode === "lock") {
        if (stage > 1) return true;
        if (stage === 0) return e.key === "Escape" || /^(Shift|Control|Alt|Meta|Tab|F\d+)/.test(e.key) ? false : (wake(), e.key.length === 1 && e.key !== " " && type(e.key), true);
        if (e.key === "Escape") return (stage = 0), animate(200, (v) => (slide = 1 - v)), true;
        if (e.key === "Enter") signIn();
        else if (e.key === "Backspace") (pass = pass.slice(0, -1)), redraw();
        else if (e.key.length === 1) type(e.key);
        else return false;
        blink = 1;
        return true;
      }
      if (start) {
        if (e.key === "Escape") return closeAll(), redraw(), true;
        if (e.key === "Enter") return drawStart.first?.(), redraw(), true;
        if (e.key === "Backspace") return (startQuery = startQuery.slice(0, -1)), redraw(), true;
        if (e.key.length === 1) return (startQuery += e.key), redraw(), true;
        return false;
      }
      if (e.key === "Escape" && (flyout || ctx)) return closeAll(), redraw(), true;
      if (e.key === "Meta") return false;
      const a = focus && APPS[focus.app];
      if (a?.key && a.key(focus, e)) return redraw(), true;
      return false;
    },
    // called every frame; true when the picture changed
    update(time) {
      now = time;
      for (const a of anims) {
        a.t0 ??= time;
        const e = Math.min(1, (time - a.t0) / a.ms);
        a.fn(e), (dirty = true);
        if (e >= 1) anims.delete(a), a.done?.();
      }
      const m = Math.floor(Date.now() / 60000);
      m !== minute && ((minute = m), (dirty = true));
      const b = live && typing() && Math.floor(time / 530) % 2 === 0 ? 1 : 0;
      b !== blink && ((blink = b), (dirty = true));
      if (!dirty) return false;
      (dirty = false), draw();
      return true;
    },
    launch, lock, redraw,
    fonts: () => (fontsIn++, redraw()),
  };
}
