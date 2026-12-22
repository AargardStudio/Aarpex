import { test, expect } from "@playwright/test";

import { createRequire } from "node:module";
import { once } from "node:events";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

let server: Server;
test.beforeAll(async () => {
  process.env.VERCEL = "1";
  const app = createRequire(import.meta.url)("../../dist/server.cjs").default;
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
});
test.afterAll(() => server?.close());

for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
  test("sign-in at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto("http://127.0.0.1:" + (server.address() as AddressInfo).port + "/app/");
    await expect(page.locator('input[type="email"]').first()).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}
