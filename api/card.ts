import { getUser } from "../lib/codewars.js";
import { svgResponse } from "../lib/svgResponse.js";
import { card } from "../lib/render.js";

export const GET = (request: Request): Promise<Response> => {
  const q = new URL(request.url).searchParams;
  return svgResponse(async () => {
    const userInfo = await getUser(q.get("user"));
    const borderless = q.get("borderless") === "true";
    const compact = q.get("compact") === "true";
    const progressBar = q.get("showProgressBar") !== "false";

    return card(userInfo, {
      limit: q.get("limit"),
      theme: q.get("theme"),
      lang: q.get("lang"),
      width: q.get("width"),
      layout: q.get("layout") === "grid" ? "grid" : "rows",
      borderless,
      compact,
      progressBar,
    });
  });
};
