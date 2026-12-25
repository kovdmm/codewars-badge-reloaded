import { progress, title, type CompletedKata, type Rank, type User } from "./codewars.js";
import { langColor } from "./langColors.js";
import { clamp, roundTo } from "./math.js";

export interface CommonOptions {
  theme?: string | null;
  borderless?: boolean;
  lang?: string | null;
  width?: string | null;
}

export interface CardOptions extends CommonOptions {
  limit?: string | null;
  compact?: boolean;
  progressBar?: boolean;
  layout?: "rows" | "grid" | "compact-bar";
}

export interface ActivityOptions extends CommonOptions {
  now?: Date;
  weekStart?: string | null;
}

const COLORS: Record<string, string> = {
  white: "#b0b0b0",
  yellow: "#ecb613",
  blue: "#3c7ebb",
  purple: "#866cc7",
  black: "#555555",
  red: "#b1361e",
};
const DARK = { bg: "#0d1117", text: "#c9d1d9", muted: "#8b949e", track: "#21262d", border: "#30363d" };
const LIGHT = { bg: "#ffffff", text: "#24292f", muted: "#57606a", track: "#eaeef2", border: "#d0d7de" };
const FONT = `font-family="Segoe UI, Helvetica, Arial, sans-serif"`;

const esc = (v: unknown) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
const color = (name: string) => COLORS[name] ?? COLORS.white;
const palette = (theme?: string | null) => (theme === "light" || theme === "auto" ? LIGHT : DARK);

/**
 * Generates CSS rules for the "auto" theme, which adapts to the viewer's preferred color scheme.
 * @param theme The theme string (should be "auto" to enable this behavior)
 * @returns A style tag with media queries for dark mode, or an empty string if not "auto"
 */
function autoStyle(theme?: string | null): string {
  if (theme !== "auto") return "";
  const rules = (Object.keys(LIGHT) as (keyof typeof LIGHT)[]).map((key) => {
    const property = key === "border" ? "stroke" : "fill";
    return `[${property}="${LIGHT[key]}"]{${property}:${DARK[key]}}`;
  });
  return `<style>@media (prefers-color-scheme:dark){${rules.join("")}}</style>`;
}

/**
 * Determines the actual size to use for an SVG dimension based on the requested size and natural size.
 * @param natural The natural size of the SVG dimension
 * @param requested The requested size as a string (e.g., from query parameters)
 * @returns The computed size in pixels
 */
function sized(natural: number, requested?: string | null): number {
  const px = Number(requested);
  return px > 0 ? Math.round(clamp(px, 50, 2000)) : natural;
}

/**
 * Opens an SVG tag with the specified width and height, and sets the displayed size.
 * @param width The natural width of the SVG
 * @param height The natural height of the SVG
 * @param shown The displayed width of the SVG
 * @returns An SVG opening tag string
 */
function open(width: number, height: number, shown: number): string {
  const root = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ${FONT}`;
  return `${root} width="${shown}" height="${Math.round((height * shown) / width)}"`;
}

/**
 * Renders a single line for a programming language in the user card.
 * @param label The label for the language (usually the programming language name)
 * @param r The rank object for the language
 * @param y The vertical position for the line
 * @param t The color palette to use
 * @param total The total width of the card
 * @param progressBar Whether to show the progress bar
 * @returns An SVG string representing the language line
 */
function row(label: string, r: Rank, y: number, t: typeof DARK, total: number, progressBar = true): string {
  const extra = total - 495;
  const track = 190 + extra;
  const width = Math.max(4, Math.round(progress(r) * track));
  const rankX = progressBar ? 345 + extra : Math.round(total / 2);
  const scoreX = progressBar ? 475 + extra : total - 20;
  return `<text x="20" y="${y + 9}" fill="${t.text}" font-size="13">${esc(label)}</text>
${
  progressBar
    ? `<rect x="140" y="${y}" width="${track}" height="10" rx="5" fill="${t.track}"/>
<rect x="140" y="${y}" width="${width}" height="10" rx="5" fill="${color(r.color)}"/>`
    : ""
}
<text x="${rankX}" y="${y + 9}" fill="${t.text}" font-size="12">${esc(r.name)}</text>
<text x="${scoreX}" y="${y + 9}" fill="${t.muted}" font-size="12" text-anchor="end">${esc(r.score)} XP</text>`;
}

function gridItem(label: string, r: Rank, index: number, width: number, t: typeof DARK): string {
  const columnGap = 12;
  const columnWidth = (width - 40 - columnGap) / 2;
  const x = 20 + (index % 2) * (columnWidth + columnGap);
  const y = 78 + Math.floor(index / 2) * 58;
  const rankWidth = Math.max(50, Math.round(r.name.length * 7 + 16));
  const rankX = x + columnWidth - rankWidth - 10;
  const rankTextColor = r.color === "yellow" || r.color === "white" ? "#161616" : "#ffffff";

  return `<rect x="${x}" y="${y}" width="${columnWidth}" height="48" rx="6" fill="${t.track}"/>
<text x="${x + 12}" y="${y + 18}" fill="${t.text}" font-size="13">${esc(label)}</text>
<rect x="${rankX}" y="${y + 8}" width="${rankWidth}" height="22" rx="11" fill="${color(r.color)}"/>
<text x="${rankX + rankWidth / 2}" y="${y + 23}" fill="${rankTextColor}" font-size="11" text-anchor="middle">${esc(r.name)}</text>
<text x="${x + 12}" y="${y + 39}" fill="${t.muted}" font-size="11">${esc(r.score)} XP</text>`;
}

/**
 * Renders a compact Codewars user card (single-line) with only the overall rank.
 * @param label The label for the rank (usually the programming language)
 * @param r The overall rank of the user
 * @param options Rendering options for the card
 * @returns An SVG string representing the compact user card
 */
export function bar(label: string, r: Rank, options: CommonOptions = {}): string {
  const t = palette(options.theme);
  const shown = sized(495, options.width);
  const width = Math.max(495, shown);
  return `${open(width, 36, shown)}>${autoStyle(options.theme)}
<rect x="0.5" y="0.5" width="${width - 1}" height="35" rx="6" fill="${t.bg}" stroke="${options.borderless ? "none" : t.border}"/>
${row(label, r, 13, t, width)}
</svg>`;
}

/**
 * Renders the compact-bar card: a title, one bar split by language shares and two columns of languages.
 * Shares are counted from the XP of the shown languages only.
 * @param user The user name for the title
 * @param languages Languages to show: display name and XP, sorted, already limited
 * @param options Rendering options for the card
 * @returns An SVG string representing the card
 */
function compactBar(user: string, languages: [name: string, xp: number][], options: CardOptions): string {
  const { theme, borderless } = options;
  const t = palette(theme);
  const shown = sized(495, options.width);
  const width = Math.max(495, shown);
  const inner = width - 50;
  const sum = languages.reduce((total, [, xp]) => total + xp, 0);
  const share = (xp: number) => (sum > 0 ? xp / sum : 0);
  const perColumn = Math.ceil(languages.length / 2);
  const height = 80 + perColumn * 25 + 10;

  let x = 0;
  const segments = languages
    .map(([name, xp]) => {
      const w = roundTo(share(xp) * inner, 2);
      const rect = `<rect x="${roundTo(25 + x, 2)}" y="55" width="${w}" height="8" fill="${langColor(name)}"/>`;
      x += w;
      return rect;
    })
    .join("\n");

  const items = languages
    .map(([name, xp], i) => {
      const column = Math.floor(i / perColumn);
      const cx = 25 + column * (inner / 2);
      const y = 80 + (i % perColumn) * 25;
      return `<circle cx="${roundTo(cx + 5, 2)}" cy="${y + 6}" r="5" fill="${langColor(name)}"/>
<text x="${roundTo(cx + 15, 2)}" y="${y + 10}" fill="${t.text}" font-size="12">${esc(cut(name, 18))} ${roundTo(share(xp) * 100, 1).toFixed(1)}%</text>`;
    })
    .join("\n");

  return `${open(width, height, shown)}>${autoStyle(theme)}
<clipPath id="bar"><rect x="25" y="55" width="${inner}" height="8" rx="4"/></clipPath>
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="6" fill="${t.bg}" stroke="${borderless ? "none" : t.border}"/>
<text x="25" y="35" fill="${t.text}" font-size="18" font-weight="bold">${esc(cut(user, 24))}: top languages</text>
<rect x="25" y="55" width="${inner}" height="8" rx="4" fill="${t.track}"/>
<g clip-path="url(#bar)">
${segments}
</g>
${items}
</svg>`;
}

/**
 * Renders a Codewars user card with overall and language-specific ranks.
 * @param data The Codewars user data
 * @param options Rendering options for the card
 * @returns An SVG string representing the user's card
 */
export function card(data: User, options: CardOptions = {}): string {
  const { limit, theme, borderless, compact, progressBar = true, lang, layout = "rows" } = options;
  const t = palette(theme);
  const bars = layout === "compact-bar";
  const n = bars
    ? clamp(Number.parseInt(limit ?? "", 10) || 6, 1, 10)
    : clamp(Number.parseInt(limit ?? "", 10) || 12, 1, 30);
  let langs = Object.entries(data.ranks.languages).sort((a, b) => b[1].score - a[1].score);
  const key = lang?.toLowerCase();
  if (key) {
    langs = langs.filter(([name]) => name === key);
    if (!langs.length) throw new Error("Language not found");
  } else {
    langs = langs.slice(0, n);
  }
  if (bars)
    return compactBar(
      data.username,
      langs.map(([name, r]) => [title(name), r.score]),
      options,
    );
  const { overall } = data.ranks;
  const gridRows = Math.ceil(langs.length / 2);
  const height = compact ? 72 : layout === "grid" ? 90 + gridRows * 58 : 90 + langs.length * 26;

  const shown = sized(495, options.width);
  const width = Math.max(495, shown);

  const rows = compact
    ? ""
    : layout === "grid"
      ? langs.map(([name, r], i) => gridItem(title(name), r, i, width, t)).join("\n")
      : langs.map(([name, r], i) => row(title(name), r, 78 + i * 26, t, width, progressBar)).join("\n");

  return `${open(width, height, shown)}>${autoStyle(theme)}
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="6" fill="${t.bg}" stroke="${borderless ? "none" : t.border}"/>
<text x="20" y="32" fill="${t.text}" font-size="18" font-weight="bold">${esc(data.username)} on Codewars</text>
<text x="20" y="55" fill="${t.muted}" font-size="13"><tspan fill="${color(overall.color)}" font-weight="bold">${esc(overall.name)}</tspan> · ${esc(overall.score)} XP · honor ${esc(data.honor)} · ${esc(data.codeChallenges.totalCompleted)} kata</text>
${rows}
</svg>`;
}

const DAY = 86_400_000;
const SHADES = ["#7a2a1c", "#b1361e", "#e0533a", "#ff8a70"];

/**
 * Renders an activity heatmap for a Codewars user. Each column represents a week, and each row represents a day (UTC).
 * @param username The username of the Codewars user
 * @param completed An array of completed kata objects
 * @param options Optional rendering options
 * @returns An SVG string representing the activity heatmap
 */
export function activity(username: string, completed: CompletedKata[], options: ActivityOptions = {}): string {
  const { theme, borderless, lang, weekStart, now = new Date() } = options;
  const t = palette(theme);
  const key = lang?.toLowerCase();
  const counts = new Map<string, number>();
  for (const { completedAt, completedLanguages } of completed) {
    if (key && !completedLanguages?.includes(key)) continue;
    const day = completedAt.slice(0, 10);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  // weeks start on Sunday as on GitHub; weekStart=monday moves Sunday to the bottom row
  const shift = weekStart === "monday" ? 6 : 0;
  const start = today - (52 * 7 + ((new Date(today).getUTCDay() + shift) % 7)) * DAY;
  const shown = sized(621, options.width);
  const width = Math.max(621, shown);
  // 53 columns fill the width: 581px of grid at the natural size
  const scale = (width - 40) / 581;
  const px = (n: number) => roundTo(n * scale, 2);
  const height = Math.round(67 + 75 * scale);
  let cells = "";
  let total = 0;
  for (let time = start, i = 0; time <= today; time += DAY, i++) {
    const day = new Date(time).toISOString().slice(0, 10);
    const n = counts.get(day) ?? 0;
    total += n;
    const fill = n ? SHADES[Math.min(n, SHADES.length) - 1] : t.track;
    cells += `<rect x="${20 + px(Math.floor(i / 7) * 11)}" y="${48 + px((i % 7) * 11)}" width="${px(9)}" height="${px(9)}" rx="${px(2)}" fill="${fill}"><title>${day}: ${n}</title></rect>`;
  }
  return `${open(width, height, shown)}>${autoStyle(theme)}
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="6" fill="${t.bg}" stroke="${borderless ? "none" : t.border}"/>
<text x="20" y="30" fill="${t.text}" font-size="14" font-weight="bold">${esc(username)}: ${total} ${key ? `${esc(title(key))} ` : ""}kata in the last year</text>
${cells}
</svg>`;
}

export interface BadgeOptions {
  width?: string | null;
  height?: string | null;
}

/**
 * Generates an SVG badge with a label and value, styled according to the specified fill color and options.
 * @param label The text label for the left side of the badge
 * @param value The text value for the right side of the badge
 * @param fill The background color for the right side of the badge
 * @param options Additional options for the badge, such as width and height
 * @returns The SVG string representing the badge
 */
export function badge(label: string, value: string, fill: string, options: BadgeOptions = {}): string {
  const h = Math.round(clamp(Number(options.height) || 28, 16, 60));
  const flat = h < 24;
  const k = h / (flat ? 20 : 28);
  const font = (flat ? 11 : 12) * k;
  const pad = (flat ? 6 : 10) * k;
  const radius = Math.round((flat ? 3 : 4) * k);
  const size = (text: string) => Math.round(text.length * font * 0.625 + pad * 2);
  const natural = size(label) + size(value);
  // never narrower than the text needs
  const total = Math.round(clamp(Number(options.width) || 0, natural, 2000));
  const l = Math.round((size(label) * total) / natural);
  const v = total - l;
  const y = Math.round(h / 2 + font / 3);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${h}" ${FONT} width="${total}" height="${h}" font-size="${Math.round(font * 10) / 10}" font-weight="${flat ? "normal" : "bold"}">
<rect width="${total}" height="${h}" rx="${radius}" fill="#24292f"/>
<rect x="${l}" width="${v}" height="${h}" rx="${radius}" fill="${color(fill)}"/>
<rect x="${l}" width="${radius}" height="${h}" fill="${color(fill)}"/>
<text x="${l / 2}" y="${y}" fill="#ffffff" text-anchor="middle">${esc(label)}</text>
<text x="${l + v / 2}" y="${y}" fill="#ffffff" text-anchor="middle">${esc(value)}</text>
</svg>`;
}
