import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  MoveHorizontal,
  Scan,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist/legacy/build/pdf.mjs";
import worker from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";
import { useEffect, useRef, useState } from "react";
import { readPDF } from "./api.ts";
import type { Item } from "./domain.ts";
import { type Fit, nextZoom, previewCount, renderScale } from "./reader.ts";
export function PdfPane({ doc, expanded, expand }: { doc: Item; expanded: boolean; expand: () => void }) {
  const [fit, mode] = useState<Fit>("page");
  const [aspect, ratio] = useState(1);
  function adjust(next: Fit) {
    mode(next);
    scale(1);
    canvas.current?.parentElement?.scrollTo?.(0, 0);
  }
  const [attempt, retry] = useState(0);
  const [pdf, setPdf] = useState<PDFDocumentProxy>();
  const [page, show] = useState(1);
  const [zoom, scale] = useState(1);
  const [state, status] = useState<"loading" | "ready" | "error">("loading");
  const [transcript, describe] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const pages = previewCount(pdf?.numPages ?? 1);
  useEffect(() => {
    const ctrl = new AbortController();
    let task: PDFDocumentLoadingTask | undefined;
    const timer = window.setTimeout(() => {
      ctrl.abort();
      status("error");
      void task?.destroy();
    }, 30000);
    async function load() {
      status("loading");
      const [lib, data] = await Promise.all([
        import("pdfjs-dist/legacy/build/pdf.mjs"),
        readPDF({ filePath: doc.filePath }, ctrl.signal, attempt),
      ]);
      if (ctrl.signal.aborted) return;
      lib.GlobalWorkerOptions.workerSrc = worker;
      task = lib.getDocument({ data });
      task.onPassword = () => {
        status("error");
        void task?.destroy();
      };
      const loaded = await task.promise;
      if (!ctrl.signal.aborted) setPdf(loaded);
    }
    load()
      .catch(() => {
        if (!ctrl.signal.aborted) status("error");
      })
      .finally(() => clearTimeout(timer));
    return () => {
      ctrl.abort();
      clearTimeout(timer);
      void task?.destroy();
    };
  }, [doc.filePath, attempt]);
  useEffect(() => {
    if (!pdf) return;
    let active = true;
    let render: RenderTask | undefined;
    status("loading");
    const timer = window.setTimeout(() => {
      active = false;
      render?.cancel();
      status("error");
    }, 20000);
    async function paint(data: PDFDocumentProxy) {
      const sheet = await data.getPage(page);
      const el = canvas.current;
      if (!el || !active) return;
      const size = sheet.getViewport({ scale: 1 });
      const viewport = sheet.getViewport({ scale: renderScale(size.width, size.height) });
      ratio(size.width / size.height);
      el.width = viewport.width;
      el.height = viewport.height;
      el.parentElement?.scrollTo?.(0, 0);
      render = sheet.render({ canvas: el, viewport });
      await render.promise;
      if (active) {
        status("ready");
        describe("");
        void sheet
          .getTextContent()
          .then((text) => {
            if (active) describe(text.items.map((item) => ("str" in item ? item.str : "")).join(" "));
          })
          .catch(() => {});
      }
    }
    paint(pdf)
      .catch(() => {
        if (active) status("error");
      })
      .finally(() => clearTimeout(timer));
    return () => {
      active = false;
      clearTimeout(timer);
      render?.cancel();
    };
  }, [pdf, page]);
  return (
    <div className="viewer">
      <div className="pagebar">
        <div className="pages">
          <button
            className="icon"
            type="button"
            aria-label="Trang trước"
            disabled={page === 1}
            onClick={() => show((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft />
          </button>
          <span aria-live="polite">{pdf ? `Trang ${page} / ${pages}` : "PDF"}</span>
          <button
            className="icon"
            type="button"
            aria-label="Trang sau"
            disabled={page === pages}
            onClick={() => show((p) => Math.min(pages, p + 1))}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="magnify">
          <button
            className="icon"
            type="button"
            title="Thu nhỏ"
            aria-label="Thu nhỏ"
            disabled={zoom <= 0.5}
            onClick={() => scale((z) => nextZoom(z, -0.25))}
          >
            <ZoomOut />
          </button>
          <button className="percent" title="Đặt lại thu phóng" type="button" onClick={() => adjust(fit)}>
            {Math.round(zoom * 100)}%
          </button>
          <button
            className="icon"
            type="button"
            aria-label="Phóng to"
            disabled={zoom >= 3}
            onClick={() => scale((z) => nextZoom(z, 0.25))}
          >
            <ZoomIn />
          </button>
        </div>
        <div className="sizing">
          <button
            type="button"
            className="icon"
            title="Vừa trang"
            aria-label="Vừa trang"
            aria-pressed={fit === "page"}
            onClick={() => adjust("page")}
          >
            <Scan />
          </button>
          <button
            type="button"
            className="icon"
            title="Vừa chiều rộng"
            aria-label="Vừa chiều rộng"
            aria-pressed={fit === "width"}
            onClick={() => adjust("width")}
          >
            <MoveHorizontal />
          </button>
          <button
            type="button"
            className="icon"
            title={expanded ? "Thoát toàn màn hình" : "Toàn màn hình"}
            aria-label={expanded ? "Thoát toàn màn hình" : "Toàn màn hình"}
            aria-pressed={expanded}
            onClick={expand}
          >
            {expanded ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users pan a zoomed page with arrow keys. */}
      <section className="paper" tabIndex={0} aria-label="Trang PDF">
        {state === "loading" && (
          <div className="loading" role="status">
            Đang mở PDF…
          </div>
        )}
        {state === "error" && (
          <div role="alert" className="empty">
            Không thể mở PDF. Tệp có thể bị lỗi, bị khóa hoặc mất kết nối.
            <button
              type="button"
              className="primary"
              onClick={() => {
                setPdf(undefined);
                show(1);
                retry(attempt + 1);
              }}
            >
              Thử lại
            </button>
          </div>
        )}
        <canvas
          key={`${page}-${attempt}`}
          ref={canvas}
          hidden={state !== "ready"}
          style={{
            width: fit === "width" ? `${zoom * 100}%` : `min(${zoom * 100}%, ${100 * aspect * zoom}cqh)`,
          }}
          aria-label={`${doc.title}, trang ${page}`}
        />
        {state === "ready" && <p className="screen-reader">{transcript}</p>}
      </section>
      {pdf && (
        <small>
          {fit === "page" ? "Vừa trang" : "Vừa chiều rộng"} · Xem trước {pages}/{pdf.numPages} trang
        </small>
      )}
    </div>
  );
}
