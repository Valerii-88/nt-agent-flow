import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch(
    process.env.CHROME ? { channel: "chrome" } : {},
  );
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.setDefaultTimeout(5000);
  await page.goto("http://127.0.0.1:4173");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  for (const card of await page.locator(".agent").all()) {
    await card.click();
    await click("Skill");
    await page.getByText("Самопроверка", { exact: true }).waitFor();
    await click("Rules");
    await page.getByText("Правила и ограничения").waitFor();
    await page.keyboard.press("Escape");
  }
  assert.equal(await page.locator(".agent").count(), 5);
  await click("Запустить демо");
  await page.locator("header").getByText("Пауза").click();
  const slider = page.getByRole("slider");
  await slider.press("End");
  await click("Итоги");
  await click("Открыть отчёт");
  await page
    .locator("pre")
    .getByText(/verified/)
    .waitFor();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.getByLabel("Сценарий").selectOption("1");
  for (let i = 0; i < 13; i++) await slider.press("ArrowRight");
  await click("G3");
  await page.getByText(/Возврат исполнителю/).waitFor();
  await page.keyboard.press("Escape");
  await slider.press("ArrowRight");
  await slider.press("ArrowRight");
  await click("G3");
  await page.getByText(/Проверяет R1 · Пройдено/).waitFor();
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".mobile button").nth(2).click();
  await click("Данные");
  await page.getByText("03_plan_p1.json", { exact: true }).first().waitFor();
  assert.deepEqual(errors, []);
  console.log("Chromium desktop and mobile passed");
} finally {
  await browser?.close();
  await server.close();
}
