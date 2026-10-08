import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

const tokenize = (s: string) => s.match(/\b\w\w+\b/g) ?? [];

const cleanSkills = (t: string) =>
  t.toLowerCase()
    .replace(/[^a-z0-9, ]/g, '')
    .replace(/\bml\b/g, 'machine learning')
    .replace(/\bai\b/g, 'artificial intelligence');

type Model = {
  titles: string[];
  vecs: Map<string, number>[];
  toVec: (tokens: string[]) => Map<string, number>;
  uniqueSkills: string[];
};
let cache: Model | null = null;

function load(): Model {
  if (cache) return cache;
  const csv = fs.readFileSync(path.join(process.cwd(), 'data', 'IT_Job_Roles_Skills.csv'), 'latin1');
  const rows = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true }).data;

  const titles = rows.map(r => r['Job Title']);
  const docs = rows.map(r => tokenize(cleanSkills(r['Skills'] ?? '')));

  // sklearn-style smoothed IDF
  const n = docs.length;
  const df = new Map<string, number>();
  docs.forEach(d => new Set(d).forEach(t => df.set(t, (df.get(t) ?? 0) + 1)));
  const idf = new Map<string, number>();
  df.forEach((c, t) => idf.set(t, Math.log((1 + n) / (1 + c)) + 1));

  const toVec = (tokens: string[]) => {
    const v = new Map<string, number>();
    tokens.forEach(t => idf.has(t) && v.set(t, (v.get(t) ?? 0) + 1));
    let norm = 0;
    v.forEach((c, t) => { const w = c * idf.get(t)!; v.set(t, w); norm += w * w; });
    norm = Math.sqrt(norm) || 1;
    v.forEach((w, t) => v.set(t, w / norm));
    return v;
  };

  const uniqueSkills = [...new Set(
    rows.flatMap(r => (r['Skills'] ?? '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean))
  )];

  cache = { titles, vecs: docs.map(toVec), toVec, uniqueSkills };
  return cache;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function extractSkills(text: string): string[] {
  const { uniqueSkills } = load();
  const t = text.toLowerCase();
  return uniqueSkills
    .filter(s => new RegExp(`(?<![a-z0-9])${esc(s)}(?![a-z0-9])`).test(t))
    .sort();
}

export function topRoles(skills: string[], topN = 30, threshold = 0.1): string[] {
  const { titles, vecs, toVec } = load();
  const q = toVec(tokenize(cleanSkills(skills.join(' '))));
  return vecs
    .map((v, i) => {
      let dot = 0;
      q.forEach((w, t) => { dot += w * (v.get(t) ?? 0); });
      return { title: titles[i], score: dot };
    })
    .filter(r => r.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, topN)
    .map(r => r.title);
}