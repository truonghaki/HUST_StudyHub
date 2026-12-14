import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium, expect } from "@playwright/test";
import express from "express";
import { createApp } from "../server/app.ts";
import { repository } from "../server/repository.ts";

const db = repository(":memory:");
const app = createApp(db);
const vite = process.argv.includes("--dev")
  ? await (await import("vite")).createServer({
      root: resolve("client"),
      server: { middlewareMode: true, fs: { allow: [resolve("client"), resolve("node_modules")] } },
    })
  : null;
app.use(vite?.middlewares || express.static(resolve("dist")));
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
const address = server.address();
if (!address || typeof address === "string") throw Error("Thiếu cổng");
const origin = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL }).catch(async (e) => {
  server.close();
  await vite?.close();
  db.close();
  throw e;
});
try {
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(origin);
    await expect(page.locator("article")).toHaveCount(27);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `test-results/home-${width}.png` });
    await page.getByLabel("Tìm tài liệu", { exact: true }).fill("giai tich");
    await page.getByLabel("Học kỳ", { exact: true }).selectOption("20251");
    await page.getByLabel("Loại tài liệu", { exact: true }).selectOption("past_exam");
    await page.getByLabel("Sắp xếp", { exact: true }).selectOption("rating");
    await expect(page.locator("article")).toHaveCount(1);
    const btn = page.getByText("Xem trước", { exact: true });
    await btn.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("canvas")).toBeVisible({ timeout: 15000 });
    const modal = page.getByRole("dialog");
    const reader = modal.locator(".paper");
    await expect(modal.getByLabel("Vừa trang")).toHaveAttribute("aria-pressed", "true");
    expect(await modal.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
    expect(
      await reader.evaluate((el) =>
        Math.max(el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth),
      ),
    ).toBeLessThanOrEqual(1);
    await modal.getByLabel("Vừa chiều rộng").click();
    await modal.getByLabel("Phóng to").click();
    await expect(modal.getByText("125%")).toBeVisible();
    await modal.getByLabel("Thu nhỏ").click();
    await modal.getByLabel("Toàn màn hình").click();
    await expect(modal.locator(".side")).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(modal).toBeVisible();
    await modal.getByLabel("Vừa trang").click();
    if (width <= 860) {
      await modal.getByText("Thông tin & đánh giá").click();
      await expect(modal.locator(".side")).toBeVisible();
      await expect(reader).toBeHidden();
      await modal.getByText("Đọc PDF").click();
    }
    await page.getByLabel("Trang sau").click();
    await page.getByLabel("Trang sau").click();
    await expect(page.getByLabel("Trang sau")).toBeDisabled();
    await expect(page.locator("canvas")).toBeVisible();
    await page.screenshot({ path: `test-results/preview-${width}.png` });
    const download = page.waitForEvent("download");
    await page.getByRole("dialog").getByText("Tải PDF", { exact: true }).click();
    expect(await readFile(await (await download).path())).toEqual(await readFile("output/pdf/mau-01.pdf"));
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByLabel("Sắp xếp", { exact: true })).toHaveValue("rating");
    await expect(page.locator("article")).toHaveCount(1);
    console.log("OK", width);
  }
  await page.goto(`${origin}/#mau-06`);
  await expect(page.getByText("Trang 1 / 2")).toBeVisible();
  await page.getByLabel("4 sao").click();
  await page.getByText("Gửi đánh giá").click();
  await expect(page.getByText("Đã lưu đánh giá của bạn.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("4 sao")).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("5 sao").click();
  await page.getByText("Cập nhật đánh giá").click();
  await expect(page.getByText("Đã lưu đánh giá của bạn.")).toBeVisible();
  const other = await browser.newPage();
  await other.goto(`${origin}/#mau-06`);
  await expect(other.locator("dialog .rating")).toHaveText("5.0(1)");
  await expect(other.getByLabel("5 sao")).toHaveAttribute("aria-pressed", "false");
  await other.goto(`${origin}/#mau-11`);
  await other.getByText("Báo cáo tài liệu", { exact: true }).click();
  await other.getByText("Tài liệu lỗi thời", { exact: true }).click();
  await other.getByText("Gửi báo cáo").click();
  await expect(other.locator("dialog .warning")).toContainText("(3)");
  expect(errors).toEqual([]);
  for (const status of [404, 403, 200]) {
    await page.route("**/pdf/*", (route) => route.fulfill({ status, body: "invalid" }), { times: 1 });
    await page.reload();
    await expect(page.getByText(/Không thể mở PDF/)).toBeVisible();
  }
  console.log("OK PDF, API, phản hồi và hai phiên");
} finally {
  await browser.close();
  await vite?.close();
  server.close();
  db.close();
}
