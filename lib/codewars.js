// Required score per rank, from https://docs.codewars.com/gamification/ranks/
// (the docs list no values above 2 dan)
const STEPS = { '-8': 0, '-7': 20, '-6': 76, '-5': 229, '-4': 643, '-3': 1768, '-2': 4829, '-1': 13147, 1: 35759, 2: 97225 };
const ORDER = [-8, -7, -6, -5, -4, -3, -2, -1, 1, 2];

const NAMES = {
  javascript: 'JavaScript', typescript: 'TypeScript', coffeescript: 'CoffeeScript', csharp: 'C#', cpp: 'C++',
  c: 'C', fsharp: 'F#', php: 'PHP', sql: 'SQL', powershell: 'PowerShell', objc: 'Objective-C', vb: 'VB',
  commonlisp: 'Common Lisp', nasm: 'NASM', riscv: 'RISC-V', cfml: 'CFML', bf: 'BF', ocaml: 'OCaml',
  purescript: 'PureScript', lambdacalc: 'Lambda Calculus', cobol: 'COBOL', d: 'D', r: 'R',
};

export const title = (key) => NAMES[key] ?? key.charAt(0).toUpperCase() + key.slice(1);

// Share of the way from the current rank to the next one, 0..1.
export function progress({ rank, score }) {
  const i = ORDER.indexOf(rank);
  if (i < 0 || i === ORDER.length - 1) return 1;
  const from = STEPS[ORDER[i]];
  const to = STEPS[ORDER[i + 1]];
  return Math.min(1, Math.max(0, (score - from) / (to - from)));
}

export async function getUser(user) {
  if (!user) throw new Error('Add ?user=NAME to the URL');
  const res = await fetch(`https://www.codewars.com/api/v1/users/${encodeURIComponent(user)}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 404) throw new Error('User not found');
  if (!res.ok) throw new Error(`Codewars error ${res.status}`);
  return res.json();
}
