// Checks prototype/index.html against the UI rules below in a real browser.
// Usage: node scripts/ui-audit.mjs [--verbose]   (needs Playwright, preinstalled in the cloud container)
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { join } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright"); // global install, so require resolves it and import doesn't
const url = pathToFileURL(join(import.meta.dirname, "../prototype/index.html")).href;
const verbose = process.argv.includes("--verbose");

function audit() {
  const rgb = (s) => {
    const m = s.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
    return s.startsWith("color(srgb") ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : m;
  };
  const alpha = (c) => (c.length > 3 ? c[3] : 1);
  const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const bgOf = (el) => {
    for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (alpha(c) > 0.5) return c; }
    return rgb(getComputedStyle(document.body).backgroundColor);
  };
  const shown = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && Number(s.opacity) > 0.05; };
  const label = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""} "${(el.textContent || "").trim().slice(0, 30)}"`;
  const out = { small: [], text: [], control: [], shadow: [], blur: [], dash: 0, hoverFade: [] };
  for (const el of document.querySelectorAll("body *")) {
    if (el.closest("svg") || !shown(el)) continue;
    const s = getComputedStyle(el);
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (ownText) {
      if (parseFloat(s.fontSize) < 13) out.small.push(`${label(el)} ${s.fontSize}`);
      const r = ratio(rgb(s.color), bgOf(el));
      if (r < 4.5) out.text.push(`${label(el)} ${r.toFixed(2)}`);
    }
    if (s.boxShadow !== "none") out.shadow.push(label(el));
    if (s.backdropFilter && s.backdropFilter !== "none") out.blur.push(label(el));
    const control = el.matches("button, input, select, textarea, a.btn, [role=button]");
    // An outline means a border on every side; a single divider line on a list row is not one.
    const outlined = ["Top", "Right", "Bottom", "Left"].every((side) => parseFloat(s[`border${side}Width`]) > 0);
    if (control && outlined && alpha(rgb(s.borderTopColor)) > 0) {
      const r = ratio(rgb(s.borderTopColor), bgOf(el.parentElement || el));
      if (r < 3) out.control.push(`${label(el)} ${r.toFixed(2)}`);
    }
  }
  out.dash = (document.body.innerText.match(/—/g) || []).length;
  for (const sheet of document.styleSheets) {
    let rules = [];
    try { rules = sheet.cssRules; } catch { continue; } // cross-origin font sheet
    for (const rule of rules) if (rule.selectorText?.includes(":hover") && rule.style?.opacity) out.hoverFade.push(rule.selectorText);
  }
  return out;
}

const browser = await chromium.launch();
const totals = {};
for (const theme of ["light", "dark"]) {
  for (const vp of [{ name: "desktop", width: 1280, height: 900 }, { name: "phone", width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto(url);
    await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    const views = await page.$$eval("a.nav[data-view]", (as) => [...new Set(as.map((a) => a.dataset.view))]);
    for (const v of views) {
      await page.evaluate((h) => { location.hash = h; }, v);
      await page.waitForTimeout(150);
      const r = await page.evaluate(audit);
      for (const [k, list] of Object.entries(r)) {
        const n = Array.isArray(list) ? list.length : list;
        totals[k] = (totals[k] ?? 0) + n;
        if (verbose && n) console.log(`[${theme} ${vp.name} ${v}] ${k}:`, Array.isArray(list) ? [...new Set(list)].slice(0, 8).join(" | ") : n);
      }
    }
    await page.close();
  }
}
await browser.close();
const names = { small: "text under 13px", text: "text under 4.5:1", control: "control borders under 3:1", shadow: "shadows", blur: "blur", dash: "em dashes shown", hoverFade: "hover opacity fades" };
let fail = 0;
for (const [k, label] of Object.entries(names)) { console.log(`${String(totals[k] ?? 0).padStart(5)}  ${label}`); fail += totals[k] ?? 0; }
console.log("Counts are summed over every view, both themes, desktop and phone.");
process.exit(fail ? 1 : 0);
