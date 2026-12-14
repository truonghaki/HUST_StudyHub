import {
  ArrowDownWideNarrow,
  Bookmark,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  FlaskConical,
  Layers3,
  LibraryBig,
  type LucideIcon,
  SearchX,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "./Dialog.tsx";
import { Card, Preview } from "./Documents.tsx";
import { types } from "./domain.ts";
import { SearchBox } from "./SearchBox.tsx";
import { type Filters, initial, options, related, search, sorts } from "./search.ts";
import { useCatalog } from "./useCatalog.ts";
import { useSaved } from "./useSaved.ts";

function Select({
  icon: Icon,
  label,
  choices,
  value,
  change,
  placeholder,
}: {
  icon: LucideIcon;
  label: string;
  choices: Record<string, string>;
  value: string;
  change: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className={`picker ${value && placeholder ? "active" : ""}`}>
      <Icon size={17} />
      <span>{Object.hasOwn(choices, value) ? choices[value] : label}</span>
      <ChevronDown size={16} />
      <select aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
        {placeholder && <option value="">{placeholder}</option>}
        {Object.entries(choices)
          .sort(([a], [b]) => (/^\d+$/.test(a) ? Number(b) - Number(a) : 0))
          .map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
      </select>
    </label>
  );
}
function initialFilters() {
  const params = new URLSearchParams(location.search);
  const sort = params.get("sort");
  return {
    q: params.get("q")?.slice(0, 120) || "",
    term: params.get("term")?.slice(0, 12) || "",
    kind: params.get("kind")?.slice(0, 32) || "",
    sort: sort === "newest" || sort === "rating" ? sort : "relevance",
  } satisfies Filters;
}
export function App() {
  const { items, state, refresh, update, stale } = useCatalog();
  const demo = items[0]?.isDemo === true;
  const { bookmarks, ids, toggle, error: storageError } = useSaved(items);
  const [filters, set] = useState<Filters>(initialFilters);
  const [onlySaved, scope] = useState(() => new URLSearchParams(location.search).get("view") === "saved");
  const otherFilters = useRef(initial);
  function switchView(next: boolean) {
    if (next === onlySaved) return;
    const previous = otherFilters.current;
    otherFilters.current = filters;
    set(previous);
    scope(next);
  }
  const [help, explain] = useState(false);
  const [selected, select] = useState(location.hash.slice(1));
  const results = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const params = new URLSearchParams();
    if (onlySaved) params.set("view", "saved");
    for (const [k, v] of Object.entries(filters))
      if (v && (k !== "sort" || v !== "relevance")) params.set(k, v);
    history.replaceState(
      history.state,
      "",
      `${location.pathname}${params.size ? `?${params}` : ""}${location.hash}`,
    );
  }, [filters, onlySaved]);
  useEffect(() => {
    const navigate = () => select(location.hash.slice(1));
    window.addEventListener("popstate", navigate);
    return () => window.removeEventListener("popstate", navigate);
  }, []);
  function open(id: string) {
    if (selected) history.replaceState(history.state, "", `#${id}`);
    else history.pushState({ preview: true }, "", `#${id}`);
    select(id);
  }
  function close() {
    if (history.state?.preview) history.back();
    else {
      history.replaceState(null, "", location.pathname + location.search);
      select("");
    }
  }
  const pool = onlySaved ? bookmarks : items;
  const visible = search(pool, filters);
  const { terms, kinds } = options(items);
  const current = items.find((x) => x.id === selected);
  const courses = search(pool, { ...filters, q: "" });
  const chips = [
    { key: "q", value: filters.q },
    { key: "term", value: filters.term && `Kỳ ${filters.term}` },
    {
      key: "kind",
      value:
        filters.kind &&
        (Object.hasOwn(types, filters.kind) ? types[filters.kind as keyof typeof types] : filters.kind),
    },
  ].filter((c) => c.value);
  const active = Object.entries(initial).some(([k, v]) => filters[k as keyof Filters] !== v);
  function reset() {
    set(initial);
    input.current?.focus();
  }
  function jump() {
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <header>
        <div className="wrap header">
          <a className="brand" href="/">
            <img alt="" width="40" height="40" src="/mark.svg" />
            <span>
              HUST <strong>StudyHub</strong>
            </span>
          </a>
          <nav aria-label="Điều hướng">
            <button type="button" aria-pressed={!onlySaved} onClick={() => switchView(false)}>
              <LibraryBig />
              Kho học liệu
            </button>
            <button type="button" aria-pressed={onlySaved} onClick={() => switchView(true)}>
              <Bookmark />
              Đã lưu {bookmarks.length > 0 && <small>{bookmarks.length}</small>}
            </button>
          </nav>
          <div className="tools">
            {demo && (
              <button type="button" className="demo" onClick={() => explain(true)}>
                <FlaskConical />
                Dữ liệu mẫu
              </button>
            )}
            <button type="button" aria-label="Hướng dẫn" className="help" onClick={() => explain(true)}>
              <CircleHelp />
              <span>Hướng dẫn</span>
            </button>
          </div>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="wrap">
            <h1>
              {onlySaved ? "Tài liệu " : "Kho học liệu "}
              <em>{onlySaved ? "đã lưu" : "HUST"}</em>
            </h1>
            <p>
              {onlySaved
                ? "Các tài liệu bạn đã đánh dấu trên trình duyệt này."
                : "Tìm đề thi, slide bài giảng và tài liệu ôn tập theo học phần."}
            </p>
            <SearchBox
              input={input}
              items={courses}
              visible={visible}
              value={filters.q}
              onChange={(q) => set({ ...filters, q })}
              jump={jump}
            />
          </div>
        </section>
        <section className="wrap results" tabIndex={-1} ref={results} aria-label="Danh sách tài liệu">
          <div className="toolbar">
            <h2 aria-live="polite">
              {onlySaved ? "Đã lưu" : active ? "Kết quả tìm kiếm" : "Tất cả tài liệu"}{" "}
              {state === "ok" && <span>{visible.length}</span>}
            </h2>
            <div className="controls">
              <Select
                label="Học kỳ"
                placeholder="Tất cả học kỳ"
                icon={CalendarDays}
                value={filters.term}
                choices={Object.fromEntries(terms.map((t) => [t, `Kỳ ${t}`]))}
                change={(term) => set({ ...filters, term })}
              />
              <Select
                label="Loại tài liệu"
                placeholder="Tất cả loại"
                icon={Layers3}
                value={filters.kind}
                choices={Object.fromEntries(kinds.map((k) => [k, types[k]]))}
                change={(kind) => set({ ...filters, kind })}
              />
              <Select
                label="Sắp xếp"
                icon={ArrowDownWideNarrow}
                value={filters.sort}
                choices={sorts}
                change={(sort) => set({ ...filters, sort: sort as Filters["sort"] })}
              />
              {active && (
                <button type="button" className="clear" onClick={reset}>
                  <X />
                  Xóa lọc
                </button>
              )}
            </div>
          </div>
          {chips.length > 0 && (
            <fieldset className="chips" aria-label="Bộ lọc đang áp dụng">
              {chips.map((c) => (
                <button
                  type="button"
                  key={c.key}
                  aria-label={`Bỏ ${c.value}`}
                  onClick={() => set({ ...filters, [c.key]: "" })}
                >
                  <span>{c.value}</span>
                  <X />
                </button>
              ))}
            </fieldset>
          )}
          {stale && (
            <p className="warning" role="status">
              Chưa cập nhật được phản hồi.{" "}
              <button type="button" onClick={() => refresh(true)}>
                Thử lại
              </button>
            </p>
          )}
          {storageError && (
            <p role="alert">Không lưu được dấu trang. Hãy cho phép lưu dữ liệu trình duyệt rồi thử lại.</p>
          )}
          {state === "loading" ? (
            <div role="status" className="loading">
              Đang tải học liệu…
            </div>
          ) : state === "error" ? (
            <div className="empty" role="alert">
              Không tải được kho học liệu. Hãy kiểm tra kết nối.
              <button type="button" className="primary" onClick={() => refresh()}>
                Thử lại
              </button>
            </div>
          ) : !items.length ? (
            <div className="empty" role="status">
              Kho học liệu hiện chưa có tài liệu.
            </div>
          ) : visible.length ? (
            <div className="grid">
              {visible.map((doc) => (
                <Card
                  key={doc.id}
                  doc={doc}
                  saved={ids.includes(doc.id)}
                  toggle={() => toggle(doc.id)}
                  open={() => open(doc.id)}
                />
              ))}
            </div>
          ) : (
            <div className="empty">
              <SearchX size={42} />
              <h3>
                {onlySaved && !bookmarks.length
                  ? "Bạn chưa lưu tài liệu nào"
                  : "Không tìm thấy tài liệu phù hợp"}
              </h3>
              <p>
                {onlySaved && !bookmarks.length
                  ? "Chọn biểu tượng dấu trang trên thẻ để lưu."
                  : "Thử một mã học phần khác hoặc xóa bộ lọc."}
              </p>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  if (onlySaved) switchView(false);
                  else reset();
                }}
              >
                {onlySaved ? "Về kho học liệu" : "Xem tất cả tài liệu"}
              </button>
            </div>
          )}
        </section>
      </main>
      <footer className="wrap">
        HUST StudyHub · Nhóm B · {demo ? "Dữ liệu mẫu dành cho thử nghiệm." : "Dự án sinh viên."}
      </footer>
      {help && (
        <Dialog title="Hướng dẫn" close={() => explain(false)}>
          <div className="guide">
            <h2>Tìm và chọn tài liệu</h2>
            <p>
              Nhập tên môn có dấu hoặc không dấu, mã học phần hoặc chủ đề. Kết hợp học kỳ và loại tài liệu để
              thu hẹp kết quả.
            </p>
            <p>
              Xem trước tối đa 3 trang, kiểm tra nguồn và học kỳ trước khi tải. Chọn dấu trang để lưu trên
              trình duyệt này.
            </p>
            {demo && (
              <>
                <h3>Về dữ liệu mẫu</h3>
                <p>
                  Mã học phần và tài liệu được tạo để thử nghiệm. Điểm và báo cáo gồm cả phiếu mẫu. Xem số
                  lượng từng loại trong phần thông tin tài liệu.
                </p>
              </>
            )}
            <p>
              {items[0]?.readOnly
                ? "Bản xem thử chưa mở đánh giá và báo cáo. Bạn vẫn có thể lưu tài liệu trên trình duyệt."
                : "Phản hồi được lưu trên máy chủ. Mỗi trình duyệt có thể sửa đánh giá và báo cáo của mình cho từng tài liệu."}
            </p>
            <p>
              Cảnh báo xuất hiện từ 3 báo cáo khác nhau. Điểm và cảnh báo không xác nhận tính đúng sai. Đây là
              dự án sinh viên, không phải kho chính thức của HUST.
            </p>
          </div>
        </Dialog>
      )}
      {current && (
        <Preview
          key={current.id}
          doc={current}
          close={close}
          update={(stats) => update(current.id, stats)}
          saved={ids.includes(current.id)}
          toggle={() => toggle(current.id)}
          storageError={storageError}
          stale={stale}
          related={related(items, current)}
          open={open}
        />
      )}
      {selected && !current && state === "ok" && (
        <Dialog title="Không tìm thấy tài liệu" close={close}>
          <p className="guide">Tài liệu này không có trong kho.</p>
        </Dialog>
      )}
    </>
  );
}
