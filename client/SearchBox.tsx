import { Search, X } from "lucide-react";
import { type RefObject, useState } from "react";
import type { Item } from "./domain.ts";
import { complete, keywords } from "./search.ts";
export function SearchBox({
  input,
  items,
  visible,
  value,
  onChange,
  jump,
}: {
  input: RefObject<HTMLInputElement | null>;
  items: Item[];
  visible: Item[];
  value: string;
  onChange: (q: string) => void;
  jump: () => void;
}) {
  const [active, highlight] = useState(-1);
  const [focused, focus] = useState(false);
  const candidates = complete(items, value);
  const open = focused && candidates.length > 0;
  const index = open && active < candidates.length ? active : -1;
  const suggestions = keywords(visible, value);
  function pick(q: string) {
    onChange(q);
    highlight(-1);
    input.current?.focus();
    focus(false);
  }
  return (
    <>
      <form
        className="search"
        aria-label="Tìm học liệu"
        onSubmit={(e) => {
          e.preventDefault();
          if (index >= 0) pick(candidates[index].code);
          else {
            focus(false);
            jump();
          }
        }}
      >
        <Search />
        <input
          ref={input}
          role="combobox"
          aria-label="Tìm tài liệu"
          type="text"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="matches"
          aria-activedescendant={index >= 0 ? `match-${index}` : undefined}
          maxLength={120}
          value={value}
          placeholder="Mã học phần, tên môn hoặc từ khóa…"
          onFocus={() => focus(true)}
          onBlur={() => {
            focus(false);
            highlight(-1);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            highlight(-1);
            focus(true);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Escape" && open) {
              e.preventDefault();
              focus(false);
              highlight(-1);
            }
            if (candidates.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
              e.preventDefault();
              focus(true);
              const next =
                e.key === "ArrowDown"
                  ? (index + 1) % candidates.length
                  : index <= 0
                    ? candidates.length - 1
                    : index - 1;
              highlight(next);
              document.getElementById(`match-${next}`)?.scrollIntoView?.({ block: "nearest" });
            }
          }}
        />
        {value && (
          <button className="icon" aria-label="Xóa từ khóa" type="button" onClick={() => pick("")}>
            <X />
          </button>
        )}
        <button className="primary" type="submit" aria-label="Tìm kiếm">
          <Search />
          <span>Tìm kiếm</span>
        </button>
        <div tabIndex={-1} id="matches" role="listbox" aria-label="Gợi ý học phần" hidden={!open}>
          {candidates.map((c, i) => (
            <div
              tabIndex={-1}
              key={c.id}
              role="option"
              id={`match-${i}`}
              aria-selected={index === i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(c.code)}
              onKeyDown={(e) => {
                if (e.key === "Enter") pick(c.code);
              }}
            >
              <strong>{c.code}</strong>
              <span>{c.name}</span>
            </div>
          ))}
        </div>
      </form>
      {suggestions.length > 0 && (
        <div className="suggestions">
          <span>Gợi ý</span>
          {suggestions.map((t) => (
            <button type="button" key={t} title={t} onClick={() => pick(t)}>
              {t}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
