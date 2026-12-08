import { parse, formatHex, wcagContrast, converter } from "culori";

const rgb = converter("rgb");
// Composite an OKLCH color with alpha over a background
function flatten(fg, bg) {
  const f = rgb(parse(fg)), b = rgb(parse(bg));
  const a = f.alpha ?? 1;
  return { mode: "rgb", r: f.r * a + b.r * (1 - a), g: f.g * a + b.g * (1 - a), b: f.b * a + b.b * (1 - a) };
}

export const T = {
  paper: "oklch(98.6% 0.003 250)",
  "paper-2": "oklch(96.6% 0.005 250)",
  "paper-3": "oklch(93.8% 0.007 250)",
  surface: "oklch(99.8% 0.005 250)",
  harbor: "oklch(97.6% 0.008 232)",
  ink: "oklch(21% 0.025 258)",
  "ink-2": "oklch(42% 0.02 258)",
  muted: "oklch(51% 0.016 258)",
  rule: "oklch(21% 0.025 258 / 0.09)",
  "rule-strong": "oklch(21% 0.025 258 / 0.48)",
  "navy-900": "oklch(22% 0.055 258)",
  "navy-800": "oklch(28% 0.065 258)",
  "navy-700": "oklch(35% 0.08 258)",
  brass: "oklch(74% 0.105 78)",
  "brass-ink": "oklch(49% 0.09 70)",
  sea: "oklch(50% 0.11 238)",
  focus: "oklch(56% 0.17 242)",
  success: "oklch(49% 0.12 155)",
  warning: "oklch(66% 0.14 58)",
  danger: "oklch(54% 0.17 25)",
  "success-soft": "oklch(95% 0.03 155)",
  "warning-soft": "oklch(96% 0.035 70)",
  "danger-soft": "oklch(96% 0.025 25)",
  "info-soft": "oklch(96% 0.02 238)",
  "loc-forward": "oklch(91% 0.035 228)",
  "loc-after": "oklch(80% 0.065 230)",
  "loc-left": "oklch(66% 0.09 234)",
  "loc-right": "oklch(51% 0.10 240)",
};

// [fg, bg, required, note]
const pairs = [
  ["ink", "paper", 4.5, "body text, staff"],
  ["ink-2", "paper", 4.5, "secondary text, staff"],
  ["muted", "paper", 4.5, "meta text, staff"],
  ["muted", "paper-2", 4.5, "meta on sidebar"],
  ["muted", "paper-3", 4.5, "meta on active row"],
  ["ink", "harbor", 4.5, "body, landing/portal"],
  ["muted", "harbor", 4.5, "meta, portal"],
  ["surface", "navy-700", 4.5, "primary button label"],
  ["surface", "navy-800", 4.5, "primary button hover"],
  ["harbor", "navy-900", 4.5, "text on navy field"],
  ["brass", "navy-900", 3, "brass accent on navy (large/UI)"],
  ["brass", "navy-900", 4.5, "brass small text on navy"],
  ["brass-ink", "harbor", 4.5, "brass as text on harbor"],
  ["brass-ink", "surface", 4.5, "brass as text on white"],
  ["navy-900", "brass", 4.5, "navy text on brass button"],
  ["sea", "paper", 4.5, "links / selection text"],
  ["sea", "surface", 4.5, "links on white"],
  ["focus", "paper", 3, "focus ring on paper"],
  ["focus", "surface", 3, "focus ring on white"],
  ["focus", "navy-900", 3, "focus ring on navy"],
  ["success", "success-soft", 4.5, "success tag"],
  ["danger", "danger-soft", 4.5, "danger tag"],
  ["ink", "warning-soft", 4.5, "warning tag (ink text)"],
  ["sea", "info-soft", 4.5, "info tag"],
  ["danger", "surface", 4.5, "error helper text"],
  ["ink", "loc-forward", 4.5, "cabin no. on FORWARD"],
  ["ink", "loc-after", 4.5, "cabin no. on AFTER"],
  ["ink", "loc-left", 4.5, "cabin no. on LEFT"],
  ["surface", "loc-right", 4.5, "cabin no. on RIGHT"],
  ["rule-strong", "surface", 3, "input border (WCAG 1.4.11)"],
  ["warning", "surface", 3, "warning icon on white"],
  ["success", "surface", 4.5, "success text on white"],
];

export function run(tokens = T) {
  const out = [];
  for (const [f, b, req, note] of pairs) {
    const bg = tokens[b];
    const fg = flatten(tokens[f], bg);
    const r = wcagContrast(fg, parse(bg));
    out.push({ f, b, ratio: +r.toFixed(2), req, pass: r >= req, note });
  }
  return out;
}

export const hex = (k, tokens = T) => formatHex(flatten(tokens[k], "white"));

if (process.argv[1].endsWith("contrast.mjs")) {
  for (const k of Object.keys(T)) console.log(k.padEnd(14), hex(k));
  console.log();
  for (const r of run()) console.log((r.pass ? "PASS" : "FAIL"), String(r.ratio).padStart(5), "need", r.req, r.f, "on", r.b, "·", r.note);
}
