import {
  activity as drawActivity,
  activityDays,
  activityLevels,
  activityTheme,
  badge as drawBadge,
  card as drawCard,
  cut,
  palette,
  shares,
  strip,
  type ActivityOptions as CoreActivityOptions,
  type BadgeOptions,
  type CardOptions as CoreCardOptions,
  type CommonOptions,
  type Entry,
  type Look,
  type Theme,
} from "badges-core";
import { progress, title, type CompletedKata, type Rank, type User } from "./codewars.js";

export type { BadgeOptions, CommonOptions };

export interface CardOptions extends Omit<CoreCardOptions, "layout"> {
  layout?: "rows" | "grid" | "compact-bar";
}

export interface ActivityOptions extends CoreActivityOptions {
  lang?: string | null;
}

/** Rank colors as Codewars names them */
const COLORS: Record<string, string> = {
  white: "#b0b0b0",
  yellow: "#ecb613",
  blue: "#3c7ebb",
  purple: "#866cc7",
  black: "#555555",
  red: "#b1361e",
};
/** Color of the activity squares when `color` is missing or unknown: the red of Codewars */
const ACTIVITY_COLOR = "red";
const color = (name: string) => COLORS[name] ?? COLORS.white!;

const THEME: Theme = {
  dark: { bg: "#0d1117", text: "#c9d1d9", muted: "#8b949e", track: "#21262d", border: "#30363d" },
  light: { bg: "#ffffff", text: "#24292f", muted: "#57606a", track: "#eaeef2", border: "#d0d7de" },
};

/** Where this site differs from the others: bars are wider, labels are not cut, no bar under the header */
const LOOK: Look = { theme: THEME, trackWidth: 190, rowsTop: () => 78, gridTop: 78 };

const entry = (label: string, r: Rank): Entry => ({
  label,
  level: r.name,
  value: `${r.score} XP`,
  progress: progress(r),
  barColor: color(r.color),
  pillTextColor: r.color === "yellow" || r.color === "white" ? "#161616" : "#ffffff",
});

/**
 * Renders a one-line strip: language, progress to the next rank, rank and XP.
 * @param label The name for the strip (a language or "Overall")
 */
export const bar = (label: string, r: Rank, options: CommonOptions = {}): string =>
  strip(entry(label, r), LOOK, options);

/**
 * Renders a Codewars user card with the overall rank and the given languages.
 * @param data The Codewars user data
 * @param languages Languages to list as [key, rank], already sorted and limited
 */
export function card(data: User, languages: [key: string, rank: Rank][], options: CardOptions = {}): string {
  const { layout = "rows" } = options;
  const t = palette(options.theme, THEME);
  if (layout === "compact-bar")
    return shares(
      {
        title: `${cut(data.username, 24)}: top languages`,
        titleFill: t.text,
        languages: languages.map(([key, r]) => [title(key), r.score]),
      },
      LOOK,
      options,
    );
  const { overall } = data.ranks;
  return drawCard(
    {
      title: `${data.username} on Codewars`,
      titleFill: t.text,
      lead: overall.name,
      leadFill: color(overall.color),
      summary: `${overall.score} XP · honor ${data.honor} · ${data.codeChallenges.totalCompleted} kata`,
      entries: languages.map(([key, r]) => entry(title(key), r)),
    },
    LOOK,
    { ...options, layout },
  );
}

/**
 * Renders an activity heatmap: kata solved per day (UTC) over the last year.
 * @param username The username of the Codewars user
 * @param completed An array of completed kata objects
 */
export function activity(username: string, completed: CompletedKata[], options: ActivityOptions = {}): string {
  const { theme, lang } = options;
  const colors = activityTheme(THEME, options.color, ACTIVITY_COLOR);
  const t = palette(theme, colors);
  // from few to many kata in a day
  const shades = activityLevels(t);
  const key = lang?.toLowerCase();
  const counts = new Map<string, number>();
  for (const { completedAt, completedLanguages } of completed) {
    if (key && !completedLanguages?.includes(key)) continue;
    const day = completedAt.slice(0, 10);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  let total = 0;
  let days = 0;
  const cells = activityDays(options).map((day) => {
    const n = counts.get(day) ?? 0;
    total += n;
    if (n) days++;
    return { paint: `fill="${n ? shades[Math.min(n, shades.length) - 1] : t.track}"`, tip: `${day}: ${n}` };
  });
  return drawActivity(
    {
      title: `${username} ${key ? `${title(key)} ` : ""}activity on Codewars`,
      titleFill: t.text,
      lead: `${total} kata`,
      leadFill: t.text,
      summary: `${days} active ${days === 1 ? "day" : "days"} in the last year`,
      cells,
    },
    colors,
    options,
  );
}

/**
 * Generates an SVG badge with a label and value.
 * @param fill The background color for the right side of the badge, as a Codewars color name
 */
export const badge = (label: string, value: string, fill: string, options: BadgeOptions = {}): string =>
  drawBadge(label, value, color(fill), options);
