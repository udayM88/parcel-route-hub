import { expect, test } from "@playwright/test";

const origin = process.env.PUBLIC_SITE_BASE_URL || "http://127.0.0.1:4174";

test.use({
  viewport: { width: 390, height: 844 },
  userAgent:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
});

test("mobile Send a Parcel opens the website flow without an app prompt", async ({ page }) => {
  await page.goto(origin);

  await page.getByRole("button", { name: "Send a Parcel", exact: false }).first().click();

  await expect(page).toHaveURL(/\/login\/?$/);
  await expect(page.getByText("Send a parcel faster with the app")).toHaveCount(0);
  await expect(page.getByText("Continue on website")).toHaveCount(0);
});
