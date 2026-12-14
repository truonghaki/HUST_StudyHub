import { useEffect, useState } from "react";
import type { Item } from "./domain.ts";

function read(key: string): string[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(data)) return [...new Set(data.filter((x): x is string => typeof x === "string"))];
  } catch {}
  return [];
}
export function useSaved(items: Item[]) {
  const key = items[0]?.isDemo === false ? "studyhub:approved" : "studyhub:saved";
  const [ids, set] = useState(() => read(key));
  const [error, notify] = useState(false);
  useEffect(() => {
    function sync() {
      set(read(key));
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key]);
  const byId = new Map(items.map((d) => [d.id, d]));
  const bookmarks = ids.flatMap((id) => byId.get(id) ?? []);
  function toggle(id: string) {
    const all = read(key);
    const next = all.includes(id) ? all.filter((x) => x !== id) : [id, ...all];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
      notify(false);
    } catch {
      notify(true);
    }
  }
  return { bookmarks, error, toggle, ids };
}
