import { type Feedback, type Item, itemsSchema, summarySchema } from "./domain.ts";

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(path, { signal: AbortSignal.timeout(15000), cache: "no-store", ...init });
  if (!response.ok) throw Error("Yêu cầu thất bại");
  return response.json();
}
export const list = async () => itemsSchema.parse(await request("/api/catalog"));
export const submit = async (id: string, value: Feedback) =>
  summarySchema.parse(
    await request(`/api/documents/${id}/feedback`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(value),
    }),
  );
export async function readPDF(doc: Pick<Item, "filePath">, signal?: AbortSignal, attempt = 0) {
  const res = await fetch(`/pdf/${doc.filePath}`, {
    cache: attempt ? "reload" : "default",
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000),
  });
  if (!res.ok) throw Error("Không thể mở tệp");
  const bytes = await res.arrayBuffer();
  const decode = new TextDecoder();
  if (
    !decode.decode(bytes.slice(0, 5)).startsWith("%PDF-") ||
    !decode.decode(bytes.slice(-1024)).includes("%%EOF")
  )
    throw Error("PDF không hợp lệ");
  return bytes;
}
