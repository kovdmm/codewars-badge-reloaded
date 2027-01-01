import assert from "node:assert";
import test, { type TestContext } from "node:test";
import { GET as activity } from "../api/activity.js";
import { GET as badge } from "../api/badge.js";
import { GET as card } from "../api/card.js";
import { progress, type CompletedKata, type Rank, type User } from "../lib/codewars.js";

const rank = (r: number, name: string, color: string, score: number): Rank => ({ rank: r, name, color, score });
const sample: User = {
  username: "kovdmm",
  honor: 1279,
  codeChallenges: { totalCompleted: 227 },
  ranks: {
    overall: rank(-4, "4 kyu", "blue", 1631),
    languages: {
      javascript: rank(-4, "4 kyu", "blue", 979),
      csharp: rank(-5, "5 kyu", "yellow", 241),
      typescript: rank(-6, "6 kyu", "yellow", 224),
      rust: rank(-6, "6 kyu", "yellow", 212),
      ruby: rank(-7, "7 kyu", "white", 37),
      python: rank(-8, "8 kyu", "white", 10),
    },
  },
};

function mockApi(t: TestContext, completed: CompletedKata[] = [], totalPages = 1) {
  t.mock.method(globalThis, "fetch", async (url: string) =>
    Response.json(url.includes("completed") ? { totalPages, data: completed } : sample),
  );
}

async function call(handler: (request: Request) => Promise<Response>, query: string) {
  return (await handler(new Request(`http://localhost/api?${query}`))).text();
}

const today = new Date().toISOString();

test("progress stays within 0..1", () => {
  assert.strictEqual(progress({ rank: -8, score: 10 }), 0.5);
  assert.strictEqual(progress({ rank: 2, score: 1e6 }), 1);
});

test("handlers render data and errors", async (t) => {
  mockApi(t);
  assert.match(await call(card, "user=kovdmm"), /JavaScript/);
  assert.match(await call(badge, "user=kovdmm&lang=rust"), /6 kyu · 212 XP/);
  assert.match(await call(badge, "user=kovdmm&lang=__proto__"), /Language not found/);
  for (const handler of [card, badge, activity]) assert.match(await call(handler, ""), /Add \?user=NAME/);
});

test("a missing profile says it may be hidden", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("", { status: 404 }));
  for (const handler of [card, badge, activity])
    assert.match(await call(handler, "user=nobody"), /User not found or profile is hidden/);
});

test("only successful images are cached", async (t) => {
  mockApi(t);
  const get = (query: string) => card(new Request(`http://localhost/api/card?${query}`));
  assert.match((await get("user=kovdmm")).headers.get("Cache-Control")!, /max-age=1800/);
  assert.strictEqual((await get("")).headers.get("Cache-Control"), "no-store");
});

test("a wider image is laid out, not scaled", async (t) => {
  mockApi(t);
  assert.match(await call(card, "user=kovdmm&width=846"), /viewBox="0 0 846 246"[^>]* width="846" height="246">/);
  assert.match(await call(activity, "user=kovdmm&width=846"), /viewBox="0 0 846 191"[^>]* width="846" height="191">/);
  assert.match(await call(card, "user=kovdmm&width=330"), /viewBox="0 0 495 246"[^>]* width="330" height="164">/);
});

test("width resizes and lang keeps one language", async (t) => {
  mockApi(t, [{ completedAt: today, completedLanguages: ["rust"] }]);
  const one = await call(card, "user=kovdmm&lang=Rust&width=990");
  assert.match(one, /viewBox="0 0 990 116"[^>]* width="990" height="116">/);
  assert.match(one, /Rust/);
  assert.doesNotMatch(one, /JavaScript/);
  assert.match(await call(card, "user=kovdmm&lang=__proto__"), /Language not found/);
  assert.match(await call(card, "user=kovdmm&width=99999"), /width="2000"/);
  assert.match(await call(card, "user=kovdmm&width=abc"), /width="495"/);
  assert.match(await call(badge, "user=kovdmm&width=300"), /width="300"/);
  assert.match(
    await call(activity, "user=kovdmm&lang=rust"),
    /kovdmm Rust activity on Codewars<\/text>[\s\S]*<tspan [^>]*>1 kata<\/tspan> · 1 active day in/,
  );
  assert.match(await call(activity, "user=kovdmm&lang=ruby"), /<tspan [^>]*>0 kata<\/tspan> · 0 active days in/);
});

test("hiding progress bars reflows rank and score columns", async (t) => {
  mockApi(t);
  const svg = await call(card, "user=kovdmm&showProgressBar=false");
  assert.match(svg, /<text x="248" y="87"[^>]*>4 kyu<\/text>/);
  assert.match(svg, /<text x="475" y="87"[^>]*>979 XP<\/text>/);
});

test("grid layout renders languages in two columns", async (t) => {
  mockApi(t);
  const svg = await call(card, "user=kovdmm&limit=6&layout=grid");
  assert.match(svg, /viewBox="0 0 495 264"/);
  assert.match(svg, /<text x="32" y="96"[^>]*>JavaScript<\/text>/);
  assert.match(svg, /<text x="265\.5" y="96"[^>]*>C#<\/text>/);
  assert.doesNotMatch(svg, /<rect x="140" y="78" width=/);
});

test("bar badge is one line with the language, progress and numbers", async (t) => {
  mockApi(t);
  const svg = await call(badge, "user=kovdmm&lang=rust&style=bar&width=846");
  assert.match(svg, /width="846" height="36"/);
  for (const text of [">Rust<", ">6 kyu<", ">212 XP<"]) assert.ok(svg.includes(text), text);
  assert.doesNotMatch(svg, /on Codewars/);
});

test("theme=auto carries both palettes", async (t) => {
  mockApi(t);
  for (const svg of [
    await call(card, "user=kovdmm&theme=auto"),
    await call(activity, "user=kovdmm&theme=auto"),
    await call(badge, "user=kovdmm&style=bar&theme=auto"),
  ]) {
    assert.match(svg, /prefers-color-scheme:dark/);
    assert.match(svg, /fill="#ffffff"/);
    assert.match(svg, /\[fill="#ffffff"\]\{fill:#0d1117\}/);
  }
  assert.doesNotMatch(await call(card, "user=kovdmm"), /<style>/);
});

test("badge takes its own width and height", async (t) => {
  mockApi(t);
  assert.match(
    await call(badge, "user=kovdmm&height=20"),
    /width="\d+" height="20" font-size="11" font-weight="normal"/,
  );
  assert.match(await call(badge, "user=kovdmm&height=20&width=250"), /width="250" height="20"/);
  const narrow = await call(badge, "user=kovdmm&width=50");
  assert.match(narrow, /height="28" font-size="12"/);
  assert.doesNotMatch(narrow, /width="50"/);
});

test("activity counts kata from every page", async (t) => {
  mockApi(t, [{ completedAt: today }], 2);
  assert.match(await call(activity, "user=kovdmm"), /<tspan [^>]*>2 kata<\/tspan> · 1 active day in the last year/);
});

test("compact-bar layout draws one bar and percentages of the shown languages", async (t) => {
  mockApi(t);
  const svg = await call(card, "user=kovdmm&layout=compact-bar&limit=2");
  assert.match(svg, /kovdmm: top languages/);
  assert.strictEqual(svg.match(/<circle /g)?.length, 2);
  assert.match(svg, />JavaScript 8\d\.\d%</);
  const shares = [...svg.matchAll(/ (\d+\.\d)%</g)].map((m) => Number(m[1]));
  assert.ok(Math.abs(shares.reduce((a, b) => a + b, 0) - 100) < 0.2);
});

test("compact-bar limit defaults to 6 and is capped at 10", async (t) => {
  mockApi(t);
  const count = async (query: string) => (await call(card, query)).match(/<circle /g)?.length ?? 0;
  assert.strictEqual(await count("user=kovdmm&layout=compact-bar"), 6);
  assert.strictEqual(await count("user=kovdmm&layout=compact-bar&limit=30"), 6);
  assert.strictEqual(await count("user=kovdmm&layout=compact-bar&limit=3"), 3);
});

test("color picks the squares; an unknown color is the default, red", async (t) => {
  mockApi(t, [{ completedAt: today }], 1);
  const fills = async (query: string) =>
    new Set([...(await call(activity, query)).matchAll(/width="9" height="9" rx="2" fill="(#\w+)"/g)].map((m) => m[1]));
  const red = await fills("user=kovdmm");
  assert.ok(red.has("#7a2a1c"));
  for (const color of ["nope", "__proto__", "BLUE", ""])
    assert.deepStrictEqual(await fills(`user=kovdmm&color=${color}`), red, color);
  assert.ok((await fills("user=kovdmm&color=blue")).has("#0c2d6b"));
  assert.ok((await fills("user=kovdmm&color=blue&theme=light")).has("#b6d9fb"));
});
