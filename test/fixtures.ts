/** Canned data shared by the snapshot test and the fixture server. */
import type { CompletedKata, Rank, User } from "../lib/codewars.js";

export const NOW = new Date("2026-12-30T12:00:00Z");
export const LONG = "averyverylonglanguagenamethatdoesnotfit";

const rank = (r: number, name: string, color: string, score: number): Rank => ({ rank: r, name, color, score });
export const sample: User = {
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
      [LONG]: rank(-8, "8 kyu", "white", 9),
      go: rank(-3, "3 kyu", "purple", 2500),
      cpp: rank(-2, "2 kyu", "purple", 5000),
      haskell: rank(-1, "1 kyu", "red", 14000),
      lua: rank(-8, "8 kyu", "black", 5),
      swift: rank(-8, "8 kyu", "pink", 4),
    },
  },
};

const day = (offset: number) => new Date(NOW.getTime() - offset * 86_400_000).toISOString().slice(0, 10);
export const completed: CompletedKata[][] = [[], [], []];
for (let i = 0; i < 330; i++) {
  const r = (i * 7919) % 13;
  for (let k = 0; k < (r > 3 ? (r % 4) + 1 : 0); k++)
    completed[i % 3]!.push({
      completedAt: `${day(i)}T10:00:00.000Z`,
      completedLanguages: k % 2 ? ["rust", "javascript"] : ["javascript"],
    });
}

/** Replaces fetch with the canned Codewars API. */
export function cannedFetch(): typeof fetch {
  return (async (url: string) => {
    const [, rest = ""] = url.split("/users/");
    const user = decodeURIComponent(rest.split(/[/?]/)[0] ?? "");
    if (user === "nobody") return new Response("", { status: 404 });
    if (user === "broken") return new Response("", { status: 503 });
    if (rest.includes("completed")) {
      const page = Number(new URL(url).searchParams.get("page"));
      return Response.json({ totalPages: completed.length, data: completed[page] ?? [] });
    }
    return Response.json({ ...sample, username: user });
  }) as unknown as typeof fetch;
}
