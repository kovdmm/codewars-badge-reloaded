import { getUser, title } from "../lib/codewars.js";
import { svgResponse } from "../lib/svgResponse.js";
import { badge, bar } from "../lib/render.js";

export const GET = (request: Request): Promise<Response> => {
  const q = new URL(request.url).searchParams;
  return svgResponse(async () => {
    const { ranks } = await getUser(q.get("user"));
    const key = q.get("lang")?.toLowerCase();
    let rank = ranks.overall;
    if (key) {
      const langRank = Object.hasOwn(ranks.languages, key) ? ranks.languages[key] : undefined;
      if (!langRank) throw new Error("Language not found");
      rank = langRank;
    }

    if (q.get("style") === "bar") {
      const barTitle = key ? title(key) : "Overall";
      const borderless = q.get("borderless") === "true";

      return bar(barTitle, rank, {
        theme: q.get("theme"),
        width: q.get("width"),
        borderless,
      });
    }

    const badgeTitle = key ? title(key) : "Codewars";
    return badge(badgeTitle, `${rank.name} · ${rank.score} XP`, rank.color, {
      width: q.get("width"),
      height: q.get("height"),
    });
  });
};
