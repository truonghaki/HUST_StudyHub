// Exercise the compiled production bundle in a DOM. Layout still requires a browser.
import { strict as assert } from "node:assert";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";
import { createApp } from "../server/app.ts";
import { repository } from "../server/repository.ts";

const db = repository(":memory:");
const server = createApp(db).listen(0, "127.0.0.1");
await once(server, "listening");
const address = server.address();
assert.ok(address && typeof address === "object");
const base = `http://127.0.0.1:${address.port}`;
const dom = new JSDOM(readFileSync("dist/index.html", "utf8"), { url: base, pretendToBeVisual: true });
const w = dom.window;
// Exercise the real bundled reader, with PDF.js running in-process and a native canvas surface.
const { createCanvas, Path2D, DOMMatrix, ImageData } = await import("@napi-rs/canvas");
const workerModule = "pdfjs-dist/legacy/build/pdf.worker.mjs";
Object.assign(globalThis, { Path2D, DOMMatrix, ImageData, pdfjsWorker: await import(workerModule) });
const surfaces = new WeakSet<HTMLCanvasElement>();
Object.defineProperty(w.HTMLCanvasElement.prototype, "getContext", {
  value(this: HTMLCanvasElement) {
    const canvas = createCanvas(this.width, this.height);
    surfaces.add(this);
    return canvas.getContext("2d");
  },
});
let failPdf = true;
// jsdom may not implement native top-layer dialogs. This shim tests content only.
w.HTMLDialogElement.prototype.showModal ??= function () {
  this.open = true;
};
w.HTMLDialogElement.prototype.close ??= function () {
  this.open = false;
};
for (const key of [
  "document",
  "location",
  "history",
  "HTMLElement",
  "MutationObserver",
  "Node",
  "localStorage",
  "window",
  "Event",
  "HTMLInputElement",
] as const) {
  Object.defineProperty(globalThis, key, { value: w[key], configurable: true });
}
const { fireEvent, screen, waitFor, within, configure } = await import("@testing-library/dom");
configure({ asyncUtilTimeout: 9000, getElementError: (m) => new Error(m || "Không khớp") });
const fetchApi = globalThis.fetch;
let session = "";
let failList = true;
let responseOverride: unknown;

let rejectWrite = true;
globalThis.fetch = async (input, init) => {
  const url = new URL(String(input), base);
  if (responseOverride !== undefined && url.pathname === "/api/catalog")
    return Response.json(responseOverride);
  if (failPdf && url.pathname.startsWith("/pdf")) return new Response("invalid", { status: 403 });
  if (failList || (init?.method === "PUT" && rejectWrite)) return new Response("failed", { status: 503 });
  const response = await fetchApi(url, { ...init, headers: { ...init?.headers, cookie: session } });
  session = response.headers.get("set-cookie")?.split(";")[0] || session;
  return response;
};
const click = (label: string) => fireEvent.click(screen.getByText(label));
const count = (n: number) => waitFor(() => assert.equal(document.querySelectorAll("article").length, n));
try {
  const entry = document.querySelector<HTMLScriptElement>('script[type="module"]');
  assert.ok(entry);
  await import(pathToFileURL(resolve("dist", new URL(entry.src).pathname.slice(1))).href);
  await screen.findByText(/Không tải được kho/);
  failList = false;
  click("Thử lại");
  await count(27);
  console.log("OK tải lỗi → thử lại, 27 thẻ");
  const input = screen.getByLabelText("Tìm tài liệu");
  fireEvent.input(input, { target: { value: "xyzxyz" } });
  await screen.findByText("Không tìm thấy tài liệu phù hợp");
  click("Xem tất cả tài liệu");
  await count(27);
  fireEvent.input(input, { target: { value: "mau00" } });
  await waitFor(() => assert.equal(input.getAttribute("aria-expanded"), "true"));
  fireEvent.keyDown(input, { key: "ArrowDown" });
  await waitFor(() => assert.equal(input.getAttribute("aria-activedescendant"), "match-0"));
  fireEvent.submit(input.closest("form") as HTMLElement);
  await waitFor(() => assert.equal((input as HTMLInputElement).value, "MAU001"));
  await count(3);
  fireEvent.input(input, { target: { value: "giai tich" } });
  await count(3);
  for (const [name, value] of [
    ["Học kỳ", "20251"],
    ["Loại tài liệu", "past_exam"],
    ["Sắp xếp", "rating"],
  ]) {
    fireEvent.change(screen.getByLabelText(name), { target: { value } });
  }
  await count(1);
  await waitFor(() => assert.ok(location.search.includes("sort=rating")));
  const query = location.search;
  fireEvent.click(screen.getByLabelText("Bỏ Kỳ 20251"));
  await waitFor(() => assert.equal(location.search.includes("term="), false));
  fireEvent.change(screen.getByLabelText("Học kỳ"), { target: { value: "20251" } });
  await waitFor(() => assert.equal(location.search, query));
  fireEvent.click(screen.getByLabelText(/^Lưu Đề/));
  click("Xem trước");
  await screen.findByText(/Không thể mở PDF/);
  failPdf = false;
  click("Thử lại");
  await screen.findByText("Trang 1 / 3");
  await waitFor(() => assert.equal(document.querySelectorAll("canvas:not([hidden])").length, 1));
  fireEvent.click(screen.getByLabelText("Trang sau"));
  await screen.findByText("Trang 2 / 3");
  fireEvent.click(screen.getByLabelText("Trang sau"));
  await screen.findByText("Trang 3 / 3");
  await waitFor(() => assert.equal(document.querySelectorAll("canvas:not([hidden])").length, 1));
  assert.ok(screen.getByLabelText("Trang sau").hasAttribute("disabled"));
  assert.ok(surfaces.has(document.querySelector("canvas") as HTMLCanvasElement));
  const dialog = within(document.querySelector("dialog") as HTMLElement);
  fireEvent.click(dialog.getByLabelText("Phóng to"));
  await dialog.findByText("125%");
  fireEvent.click(dialog.getByLabelText("Vừa chiều rộng"));
  await dialog.findByText("100%");
  fireEvent.click(dialog.getByLabelText("Toàn màn hình"));
  await dialog.findByLabelText("Thoát toàn màn hình");
  fireEvent.click(dialog.getByLabelText("Thoát toàn màn hình"));
  console.log("OK tìm, lọc, xếp, đánh dấu, xử lý lỗi PDF");
  fireEvent.click(screen.getByLabelText("1 sao"));
  await waitFor(() => assert.equal(screen.getByText("Gửi đánh giá").hasAttribute("disabled"), false));
  click("Gửi đánh giá");
  await screen.findByText(/Chưa lưu được/);
  assert.equal(document.querySelector("article .rating b")?.textContent, "4.8");
  rejectWrite = false;
  click("Gửi đánh giá");
  await screen.findByText(/Đã lưu đánh giá/);
  assert.equal(document.querySelector("article .rating b")?.textContent, "4.5");
  click("Báo cáo tài liệu");
  await screen.findByText("Chọn lý do");
  click("Tài liệu lỗi thời");
  await waitFor(() => assert.equal(screen.getByText("Gửi báo cáo").hasAttribute("disabled"), false));
  click("Gửi báo cáo");
  await screen.findByText(/Đã lưu báo cáo/);
  console.log("OK không đổi điểm khi lỗi, ghi lại thành công, gửi báo cáo");
  failPdf = true;
  fireEvent.click(screen.getByText("Slide bài giảng Giải tích 1"));
  await waitFor(() => assert.equal(location.hash, "#mau-11"));
  await screen.findByText(/Không thể mở PDF/);
  click("Quay lại");
  await waitFor(() => assert.equal(document.querySelectorAll("dialog").length, 0));
  assert.equal(query, location.search);
  await count(1);

  fireEvent.click(within(document.querySelector("nav") as HTMLElement).getByText(/Đã lưu/));
  await count(1);
  await waitFor(() => assert.equal(location.search, "?view=saved"));
  fireEvent.click(within(document.querySelector("nav") as HTMLElement).getByText("Kho học liệu"));
  await waitFor(() => assert.equal(location.search, query));
  click("Xóa lọc");
  await count(27);
  console.log("OK quay lại, giữ bộ lọc, xóa lọc và xem danh sách đã lưu");
  const refresh = () => w.dispatchEvent(new w.Event("online"));
  responseOverride = [{ id: "malformed" }];
  refresh();
  await screen.findByText(/Chưa cập nhật được phản hồi/);
  await count(27);
  responseOverride = [];
  refresh();
  await screen.findByText("Kho học liệu hiện chưa có tài liệu.");
  responseOverride = undefined;
  db.write("mau-06", "second-test", { stars: 4 });
  refresh();
  await count(27);
  await waitFor(() =>
    assert.equal(document.querySelectorAll("article")[5].querySelector(".rating b")?.textContent, "4.0"),
  );
  console.log("OK danh mục rỗng, lỗi dữ liệu giữ kết quả cũ và làm mới phản hồi từ phiên khác");
} finally {
  server.close();
  db.close();
  dom.window.close();
}
