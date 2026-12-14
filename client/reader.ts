export type Fit = "page" | "width";
export const previewCount = (pages: number) => Math.min(3, pages);
export const nextZoom = (zoom: number, delta: number) => Math.max(0.5, Math.min(3, zoom + delta));
// Avoid allocating an oversized canvas on extreme portrait or landscape files.
export function renderScale(width: number, height: number) {
  if (!Number.isFinite(width + height) || width <= 0 || height <= 0) throw Error("Khổ trang không hợp lệ");
  return Math.min(2200 / width, 3200 / height);
}
