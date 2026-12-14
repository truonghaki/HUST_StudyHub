import { useCallback, useEffect, useRef, useState } from "react";
import { list } from "./api.ts";
import type { Item, Summary } from "./domain.ts";
export function useCatalog() {
  const [items, setItems] = useState<Item[]>([]);
  const [state, status] = useState<"loading" | "error" | "ok">("loading");
  const [stale, mark] = useState(false);
  const revision = useRef(0);
  const refresh = useCallback(async (quiet = false) => {
    const id = ++revision.current;
    if (!quiet) status("loading");
    try {
      const result = await list();
      if (id !== revision.current) return;
      setItems(result);
      mark(false);
      status("ok");
    } catch {
      if (id !== revision.current) return;
      if (quiet) mark(true);
      else status("error");
    }
  }, []);
  useEffect(() => {
    void refresh();
    return () => {
      revision.current++;
    };
  }, [refresh]);
  useEffect(() => {
    if (state !== "ok") return;
    function reload() {
      if (!document.hidden) void refresh(true);
    }
    const timer = window.setInterval(reload, 30000);
    window.addEventListener("focus", reload);
    window.addEventListener("online", reload);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", reload);
      window.removeEventListener("online", reload);
    };
  }, [refresh, state]);
  function update(id: string, stats: Summary) {
    revision.current++;
    setItems((prev) => prev.map((d) => (d.id === id ? { ...d, ...stats } : d)));
  }
  return { items, state, stale, refresh, update };
}
