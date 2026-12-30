import { clamp } from "badges-core";

export interface Rank {
  rank: number;
  name: string;
  color: string;
  score: number;
}

export interface User {
  username: string;
  honor: number;
  codeChallenges: { totalCompleted: number };
  ranks: { overall: Rank; languages: Record<string, Rank> };
}

export interface CompletedKata {
  completedAt: string;
  completedLanguages?: string[];
}

interface CompletedPage {
  totalPages: number;
  data: CompletedKata[];
}

/** Required score per rank, from https://docs.codewars.com/gamification/ranks/ */
const STEPS: [rank: number, score: number][] = [
  [-8, 0],
  [-7, 20],
  [-6, 76],
  [-5, 229],
  [-4, 643],
  [-3, 1768],
  [-2, 4829],
  [-1, 13147],
  [1, 35759],
  [2, 97225],
];

/** Prettified names for programming languages, based on their display names on Codewars */
const NAMES: Record<string, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  coffeescript: "CoffeeScript",
  csharp: "C#",
  cpp: "C++",
  c: "C",
  fsharp: "F#",
  php: "PHP",
  sql: "SQL",
  powershell: "PowerShell",
  objc: "Objective-C",
  vb: "VB",
  commonlisp: "Common Lisp",
  nasm: "NASM",
  riscv: "RISC-V",
  cfml: "CFML",
  bf: "BF",
  ocaml: "OCaml",
  purescript: "PureScript",
  lambdacalc: "Lambda Calculus",
  cobol: "COBOL",
  d: "D",
  r: "R",
};

export const title = (key: string): string =>
  Object.hasOwn(NAMES, key) ? NAMES[key]! : key.charAt(0).toUpperCase() + key.slice(1);

export function progress({ rank, score }: Pick<Rank, "rank" | "score">): number {
  const i = STEPS.findIndex(([r]) => r === rank);
  const current = STEPS[i];
  const next = STEPS[i + 1];
  if (!current || !next) {
    return 1;
  }
  return clamp((score - current[1]) / (next[1] - current[1]), 0, 1);
}

async function api<T>(user: string, path = ""): Promise<T> {
  const res = await fetch(`https://www.codewars.com/api/v1/users/${encodeURIComponent(user)}${path}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 404) {
    throw new Error("User not found or profile is hidden");
  }
  if (!res.ok) {
    throw new Error(`Codewars error ${res.status}`);
  }
  return (await res.json()) as T;
}

function required(user: string | null): string {
  if (!user) {
    throw new Error("Add ?user=NAME to the URL");
  }
  return user;
}

export async function getUser(user: string | null): Promise<User> {
  return api<User>(required(user));
}

/**
 * Fetches the list of completed kata for a given user.
 * Reads up to 10 pages of completed kata, with 200 kata per page (maximum 2000 kata).
 * @param user The username of the Codewars user
 * @returns An array of completed kata objects
 */
export async function getCompleted(user: string | null): Promise<CompletedKata[]> {
  const name = required(user);
  const load = (page: number) => api<CompletedPage>(name, `/code-challenges/completed?page=${page}`);
  const first = await load(0);
  const length = Math.min(first.totalPages, 10);
  const pageNumbers = Array.from({ length }, (_, i) => i).slice(1); // skip the first page
  const rest = await Promise.all(pageNumbers.map((page) => load(page)));
  return [first, ...rest].flatMap((p) => p.data);
}

/** Languages sorted by score, largest first, by the key Codewars uses (such as "csharp") */
export const topLanguages = (data: User): [key: string, rank: Rank][] =>
  Object.entries(data.ranks.languages).sort((a, b) => b[1].score - a[1].score);

/** Finds a language by key, ignoring case */
export function findLanguage(data: User, name: string): [key: string, rank: Rank] | undefined {
  const key = name.toLowerCase();
  const rank = Object.hasOwn(data.ranks.languages, key) ? data.ranks.languages[key] : undefined;
  return rank && [key, rank];
}
