import { findLanguage, getUser, topLanguages } from "../lib/codewars.js";
import { clamp } from "badges-core";
import { svgResponse } from "../lib/svgResponse.js";
import { card } from "../lib/render.js";

export const GET = (request: Request): Promise<Response> => {
  const q = new URL(request.url).searchParams;
  return svgResponse(async () => {
    const data = await getUser(q.get("user"));
    const borderless = q.get("borderless") === "true";
    const layout = q.get("layout");
    const compact = q.get("compact") === "true";
    const progressBar = q.get("showProgressBar") !== "false";

    const lang = q.get("lang");
    const compactBar = layout === "compact-bar";
    let languages = topLanguages(data);
    if (lang) {
      const found = findLanguage(data, lang);
      if (!found) throw new Error("Language not found");
      languages = [found];
    } else {
      const limit = Number.parseInt(q.get("limit") ?? "", 10) || (compactBar ? 6 : 12);
      languages = languages.slice(0, clamp(limit, 1, compactBar ? 10 : 30));
    }

    return card(data, languages, {
      theme: q.get("theme"),
      width: q.get("width"),
      layout: layout === "grid" || layout === "compact-bar" ? layout : "rows",
      borderless,
      compact,
      progressBar,
    });
  });
};
