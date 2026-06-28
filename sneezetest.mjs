import { chromium } from "playwright";

const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
page.setDefaultTimeout(60000);

const errors = [];
page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });

async function shot(name) {
  await page.screenshot({ path: `/tmp/sneeze-${name}.png` });
  console.log(`Screenshot: /tmp/sneeze-${name}.png`);
}

// Wait for any open dialog overlay to fully close
async function waitForDialogClosed() {
  await page.waitForSelector("[data-slot='dialog-overlay']", { state: "detached", timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(300);
}

// 1. Main tracker
console.log("Loading tracker...");
await page.goto("http://localhost:3000", { timeout: 60000 });
await page.waitForLoadState("domcontentloaded");
await page.waitForTimeout(2000);
await shot("01-tracker");

// 2. Add person Bob
await page.click("button:has-text('+ Add Person')");
await page.waitForSelector("[role=dialog]");
await page.fill("input#person-name", "Bob");
await shot("02-add-dialog");
await page.click("[role=dialog] button[type=submit]");
await waitForDialogClosed();
await page.waitForTimeout(600);

// 3. Add Carol
await page.click("button:has-text('+ Add Person')");
await page.waitForSelector("[role=dialog]");
await page.fill("input#person-name", "Carol");
await page.click("[role=dialog] button[type=submit]");
await waitForDialogClosed();
await page.waitForTimeout(600);
await shot("03-three-people");

// 4. Sneeze 11x on Bob → threshold exceeded
const bobCard = page.locator(".grid > div").filter({ hasText: "Bob" });
const bobBtn = bobCard.locator("button:has-text('🤧')");
for (let i = 0; i < 11; i++) {
  await bobBtn.click();
  await page.waitForTimeout(200);
}
await page.waitForTimeout(800);
await shot("04-threshold-exceeded");

// 5. Threshold settings dialog
await page.click("button:has-text('⚙')");
await page.waitForSelector("[role=dialog]");
await shot("05-threshold-dialog");
await page.keyboard.press("Escape");
await waitForDialogClosed();

// 6. Dashboard
console.log("Loading dashboard...");
await page.click("button:has-text('📊 Dashboard')");
await page.waitForURL("**/dashboard", { timeout: 60000 });
await page.waitForSelector("table", { timeout: 60000 });
await page.waitForTimeout(1000); // ensure people + records both loaded
await shot("06-dashboard");

// 7. Edit first record — people should be loaded now
await page.locator("button:has-text('✏️')").first().click();
await page.waitForSelector("[role=dialog]");
await page.waitForTimeout(500);
await shot("07-edit-dialog");
await page.keyboard.press("Escape");
await waitForDialogClosed();

await browser.close();

if (errors.length) console.log("\nConsole errors:", errors);
else console.log("\nNo console errors.");
console.log("Done.");
