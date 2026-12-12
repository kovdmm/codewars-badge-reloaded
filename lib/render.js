import { progress, title } from './codewars.js';

const COLORS = { white: '#b0b0b0', yellow: '#ecb613', blue: '#3c7ebb', purple: '#866cc7', black: '#555555', red: '#b1361e' };
const THEMES = {
  dark: { bg: '#0d1117', text: '#c9d1d9', muted: '#8b949e', track: '#21262d', border: '#30363d' },
  light: { bg: '#ffffff', text: '#24292f', muted: '#57606a', track: '#eaeef2', border: '#d0d7de' },
};
const FONT = `font-family="Segoe UI, Helvetica, Arial, sans-serif"`;

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const color = (name) => COLORS[name] ?? COLORS.white;

export function card(data, { limit = 12, theme = 'dark', borderless = false } = {}) {
  const t = Object.hasOwn(THEMES, theme) ? THEMES[theme] : THEMES.dark;
  const n = Math.min(30, Math.max(1, Number.parseInt(limit, 10) || 12));
  const langs = Object.entries(data.ranks.languages).sort((a, b) => b[1].score - a[1].score).slice(0, n);
  const overall = data.ranks.overall;
  const height = 90 + langs.length * 26;

  const rows = langs.map(([key, r], i) => {
    const y = 78 + i * 26;
    const width = Math.max(4, Math.round(progress(r) * 190));
    return `<text x="20" y="${y + 9}" fill="${t.text}" font-size="13">${esc(title(key))}</text>
<rect x="140" y="${y}" width="190" height="10" rx="5" fill="${t.track}"/>
<rect x="140" y="${y}" width="${width}" height="10" rx="5" fill="${color(r.color)}"/>
<text x="345" y="${y + 9}" fill="${t.text}" font-size="12">${esc(r.name)}</text>
<text x="475" y="${y + 9}" fill="${t.muted}" font-size="12" text-anchor="end">${esc(r.score)} XP</text>`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="${height}" viewBox="0 0 495 ${height}" ${FONT}>
<rect x="0.5" y="0.5" width="494" height="${height - 1}" rx="6" fill="${t.bg}" stroke="${borderless ? 'none' : t.border}"/>
<text x="20" y="32" fill="${t.text}" font-size="18" font-weight="bold">${esc(data.username)} on Codewars</text>
<text x="20" y="55" fill="${t.muted}" font-size="13"><tspan fill="${color(overall.color)}" font-weight="bold">${esc(overall.name)}</tspan> · ${esc(overall.score)} XP · honor ${esc(data.honor)} · ${esc(data.codeChallenges.totalCompleted)} kata</text>
${rows}
</svg>`;
}

export function badge(label, value, fill) {
  const l = Math.round(String(label).length * 7.5) + 20;
  const v = Math.round(String(value).length * 7.5) + 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${l + v}" height="28" ${FONT} font-size="12" font-weight="bold">
<rect width="${l + v}" height="28" rx="4" fill="#24292f"/>
<rect x="${l}" width="${v}" height="28" rx="4" fill="${color(fill)}"/>
<rect x="${l}" width="4" height="28" fill="${color(fill)}"/>
<text x="${l / 2}" y="18" fill="#ffffff" text-anchor="middle">${esc(label)}</text>
<text x="${l + v / 2}" y="18" fill="#ffffff" text-anchor="middle">${esc(value)}</text>
</svg>`;
}

export function send(res, svg, ok = true) {
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', ok ? 'public, max-age=1800, s-maxage=1800' : 'no-store');
  res.status(200).send(svg);
}
