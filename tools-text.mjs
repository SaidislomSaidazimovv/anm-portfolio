// Rewrites the plain-text version of the page (screen readers, search engines, no-3D browsers) from src/content.js.
// Run: node tools-text.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { intro, sheets, contactNote, cv, tools, links, me } from "./src/content.js";
import { projects } from "./src/projects.js";
const e = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const li = (a) => (a?.length ? `<ul>${a.map((x) => `<li>${x}</li>`).join("")}</ul>` : "");
const a = (u, t) => `<a href="${e(u)}" target="_blank" rel="noopener">${e(t)}</a>`;
const name = me.name.join(" ");
const mine = projects.filter((p) => !p.sample);
const text = `<h1>${e(name)}</h1>
<p>${e(me.tagline)}</p>
<p>${e(intro.text)}</p>
${li([...me.fields, ...me.looking].map(([k, v]) => `${e(k[0].toUpperCase() + k.slice(1).toLowerCase())}: ${e(v)}`))}
${mine.length ? "<h2>Work</h2>" : ""}
${mine.map((p) => `<h3>${e(p.name)}</h3><p>${e(p.title)}. ${e(p.intro)}</p>${p.page.filter((b) => b[0] === "text" || b[0] === "side").map((b) => `<p>${e(b[0] === "text" ? b[2] : b[3])}</p>`).join("")}<p>Made with ${e(p.tools.join(", "))}.</p>${p.url ? `<p>${a(p.url, p.link)}</p>` : ""}`).join("\n")}
${sheets.map((s) => `<h2>${e(s.title)}</h2>${s.entries.map((x) => `<p>${e([x.name, x.role, x.when, x.text].filter(Boolean).join(". "))}</p>${li((x.list || []).map(e))}`).join("")}`).join("\n")}
<h2>Tools</h2>${li(tools.map(([k, v]) => `${e(k)}: ${e(v)}`))}
<h2>Contact</h2><p>${e(contactNote)}</p>${li([...links.map((l) => a(l.url, l.app)), a(cv, "Resume (PDF)")])}`;
const desc = `${name}, ${me.fields[0][1]} in Tashkent. An interactive 3D desk: open the laptop for work, the folder for experience, the note for tools and the phone for contact links.`;
let h = readFileSync("index.html", "utf8");
h = h.replace(/(<section[^>]*id="text"[^>]*>)[\s\S]*?(<\/section>)/, (_, x, y) => `${x}\n${text}\n${y}`)
  .replace(/<title>.*?<\/title>/, `<title>${e(name)} • Portfolio</title>`)
  .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${e(desc)}">`)
  .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${e(name)} • Portfolio">`)
  .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${e(desc)}">`)
  .replace(/<meta property="og:(image|image:[a-z]+|url)"[^>]*>\n?/g, "").replace(/<link rel="canonical"[^>]*>\n?/, "")
  .replace(/<script type="application\/ld\+json">.*?<\/script>/s, `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name, jobTitle: me.fields[0][1], sameAs: links.filter((l) => l.url.startsWith("https")).map((l) => l.url) }).replace(/</g, "\\u003c")}</script>`);
writeFileSync("index.html", h);
