import { expect, test } from "@playwright/test";

const PAGES = [
    ...["es", "en"].flatMap((l) =>
        ["", "/about", "/contact", "/news"].map((p) => `/${l}${p}`),
    ),
    "/panel/login",
];

for (const path of PAGES) {
    test(`${path} opens without errors`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("console", (m) => {
            // Vercel's visit counter only exists on the deployed site.
            if (m.type() === "error" && !m.location().url.includes("/_vercel/"))
                errors.push(m.text());
        });
        const res = await page.goto(path);
        expect(res?.status()).toBe(200);
        await expect(page.locator("h1").first()).toBeVisible();
        // Scroll to the end so everything that waits to be seen gets drawn.
        await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += 500) {
                window.scrollTo(0, y);
                await new Promise((r) => setTimeout(r, 60));
            }
        });
        const wide = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(wide, "wider than the screen").toBeLessThanOrEqual(1);
        expect(errors).toEqual([]);
    });
}

test("contact form sends what was written", async ({ page }) => {
    // Answered here: the real route mails the clinic's inbox.
    let sent = "";
    await page.route("**/api/contact", async (route) => {
        sent = route.request().postData() ?? "";
        await route.fulfill({ status: 200, json: { ok: true } });
    });
    await page.goto("/en/contact");
    await page.locator("input[name=name]").fill("Smoke Test");
    await page.locator("input[name=email]").fill("smoke@example.com");
    await page.locator("textarea[name=message]").fill("Hello from the smoke test");
    const form = page.locator("form", { has: page.locator("textarea[name=message]") });
    await form.locator("button[type=submit]").click();
    await expect.poll(() => sent).toContain("Hello from the smoke test");
    await expect(page.locator("textarea[name=message]")).toHaveValue("");
});
