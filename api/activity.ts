import { getCompleted } from "../lib/codewars.js";
import { svgResponse } from "../lib/svgResponse.js";
import { activity } from "../lib/render.js";

export const GET = (request: Request): Promise<Response> => {
  const q = new URL(request.url).searchParams;
  return svgResponse(async () => {
    const user = q.get("user");
    const completed = await getCompleted(user);
    const borderless = q.get("borderless") === "true";

    return activity(user!, completed, {
      theme: q.get("theme"),
      lang: q.get("lang"),
      color: q.get("color"),
      weekStart: q.get("weekStart"),
      width: q.get("width"),
      borderless,
    });
  });
};
