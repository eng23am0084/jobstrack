const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

(async () => {
  const docsDirectory = path.join(__dirname, "..", "docs");
  fs.mkdirSync(docsDirectory, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto("http://localhost:5173", { waitUntil: "networkidle" });

  await page.screenshot({ path: path.join(docsDirectory, "list.png"), fullPage: true });
  await page.screenshot({ path: path.join(docsDirectory, "form.png"), fullPage: true });

  await page.locator('.application-form input[type="text"]').first().fill("");
  await page.locator(".application-form button[type=submit]").click();
  await page.locator(".field-error").first().waitFor();
  await page.screenshot({ path: path.join(docsDirectory, "error.png"), fullPage: true });

  await browser.close();
})();
