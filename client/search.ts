import { type Item, types } from "./domain.ts";
export const sorts = { relevance: "Phù hợp nhất", newest: "Mới nhất", rating: "Đánh giá cao" };
export type Filters = { q: string; term: string; kind: string; sort: keyof typeof sorts };
export const initial: Filters = { q: "", term: "", kind: "", sort: "relevance" };
export function normalize(input: string) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
function score(d: Item, q: string) {
  if (!q) return 0;
  const code = normalize(d.course.code);
  if (q === code) return 10;
  const name = normalize(d.course.name);
  const title = normalize(d.title);
  const fields = [
    code,
    name,
    title,
    normalize([...d.course.aliases, ...d.keywords, types[d.type]].join(" ")),
  ];
  if (!q.split(" ").every((token) => fields.some((field) => field.includes(token)))) return -1;
  if (name === q) return 8;
  if (code.startsWith(q)) return 7;
  if (name.includes(q) || title.includes(q)) return 5;
  return 1;
}
export function search(items: Item[], { q, term, kind, sort }: Filters) {
  const query = normalize(q);
  return items
    .filter((d) => (!term || d.semester === term) && (!kind || d.type === kind))
    .map((d) => ({ d, rank: score(d, query) }))
    .filter((x) => x.rank >= 0)
    .sort((a, b) => {
      if (sort === "newest")
        return Number(b.d.semester) - Number(a.d.semester) || a.d.id.localeCompare(b.d.id);
      if (sort === "rating")
        return (
          (b.d.average ?? 0) - (a.d.average ?? 0) || b.d.votes - a.d.votes || a.d.id.localeCompare(b.d.id)
        );
      return b.rank - a.rank;
    })
    .map((x) => x.d);
}
export function options(items: Item[]) {
  return {
    terms: [...new Set(items.flatMap((d) => (d.semester ? [d.semester] : [])))].sort().reverse(),
    kinds: [...new Set(items.map((d) => d.type))],
  };
}

export function related(items: Item[], current: Item) {
  return search(
    items.filter((d) => d.courseId === current.courseId && d.id !== current.id),
    { ...initial, sort: "newest" },
  ).slice(0, 3);
}
export function complete(items: Item[], query: string) {
  const q = normalize(query);
  if (!q) return [];
  const courses = [...new Map(items.map((d) => [d.courseId, d.course])).values()];
  return courses
    .map((c) => {
      const code = normalize(c.code),
        name = normalize(c.name);
      const combined = [name, code, ...c.aliases.map(normalize)].join(" ");
      const priority =
        code === q
          ? 4
          : code.startsWith(q) || name.startsWith(q)
            ? 3
            : combined.includes(q)
              ? 2
              : q.split(" ").every((token) => combined.includes(token))
                ? 1
                : 0;
      return { course: c, priority };
    })
    .filter((x) => x.priority > 0)
    .sort((a, b) => b.priority - a.priority || a.course.code.localeCompare(b.course.code))
    .slice(0, 5)
    .map((x) => x.course);
}
export function keywords(items: Item[], query: string) {
  const q = normalize(query);
  const terms = items.flatMap((d) => (q ? [...d.keywords, d.course.name] : [d.course.name, ...d.keywords]));
  return [...new Set(terms)].filter((t) => normalize(t) !== q && t.length <= 30).slice(0, 3);
}
