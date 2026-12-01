import { expect, test } from "@playwright/test";

test("the arrival camera responds to native scroll and respects reduced motion", async ({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  const hero = page.locator(".arrival");
  await page.mouse.move(750,310);
  await expect.poll(() => hero.evaluate(el=>el.style.getPropertyValue("--pan-x"))).not.toBe("");
  await page.mouse.wheel(0,300);
  await expect.poll(() => hero.evaluate(el=>Number(el.style.getPropertyValue("--travel")))).toBeGreaterThan(0);
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(page.locator(".arrival-camera")).toHaveCSS("animation-name","none");
  await expect(page.locator(".arrival-atmosphere")).toHaveCSS("transform","none");
});

test("the office pin opens the first-floor office from both maps", async ({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.locator(".khe-estate-preview").scrollIntoViewIfNeeded();
  const office = page.getByRole("button",{name:/Society office\s*B-06 · Flat 01/i});
  await office.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/building=B-06&floor=1&flat=01/);
  await expect(page.locator(".khe-flat-detail")).toContainText("Society office");
  await page.getByRole("combobox",{name:"Building",exact:true}).selectOption("B-07");
  await office.click();
  await expect(page.locator(".khe-flat-detail")).toContainText("B-06, first floor");
});
import { resolve } from "node:path";

test("the photograph and model switch works with keyboard and reduced motion", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const map = page.locator(".living-map");
  const photo = map.getByRole("button", {name:"Photograph", exact:true});
  await photo.focus();
  await page.keyboard.press("Enter");
  await expect(photo).toHaveAttribute("aria-pressed","true");
  await expect(map.locator(".map-photo")).toHaveCSS("opacity","1");
  await expect(map.locator(".model-layer")).toHaveAttribute("inert","");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(map.locator(".map-photo")).toHaveCSS("opacity","0");
  await expect(map.getByRole("button",{name:"Inspect B-12"})).toBeVisible();
});

test("published society albums display approved photographs beside the curated collection", async ({ page }) => {
  await page.route("**/api/gallery/albums", route => route.fulfill({
    json: [{
      id: 7, title: "Garden walks", published: true,
      photos: [{ id: 31, caption: "White flowers in the courtyard", consent: true, published: true }],
    }],
  }));
  await page.route("**/api/gallery/photos/31", route => route.fulfill({
    path: resolve(process.cwd(), "public/photos/blossoms.jpg"), contentType: "image/jpeg",
  }));
  await page.goto("/memories");
  const albums = page.getByRole("region", { name: "Society photo albums" });
  await expect(albums.getByRole("heading", { name: "Garden walks" })).toBeVisible();
  const picture = albums.getByRole("img", { name: "White flowers in the courtyard" });
  await picture.scrollIntoViewIfNeeded();
  await expect.poll(() => picture.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(albums.getByRole("link")).toHaveAttribute("href", "/api/gallery/photos/31");
  await expect(page.getByRole("button", { name: /^View photograph/ })).toHaveCount(11);
});

test("the arrival photographs cycle, and the album link opens the gallery", async ({
  page,
}) => {
  await page.goto("/");
  const arrival = page.getByRole("region", {
    name: "Welcome to Kallyanpur Housing Estate",
  });
  await expect(arrival.getByRole("heading", { level: 1 })).toContainText(
    "A little heaven",
  );
  const picture = arrival.getByRole("img");
  await expect(picture).toHaveAttribute("src", "/photos/estate-green.jpg");

  await arrival
    .getByRole("button", { name: "Previous estate photograph" })
    .click();
  await expect(picture).toHaveAttribute("src", "/photos/residences.jpg");
  await arrival.getByRole("button", { name: "Next estate photograph" }).click();
  await expect(picture).toHaveAttribute("src", "/photos/estate-green.jpg");

  await arrival.getByRole("link", { name: "Browse memories" }).click();
  await expect(page).toHaveURL(/\/memories$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Memories of KHE.",
  );
});

test("album filtering and keyboard navigation keep the viewer within the chosen album", async ({
  page,
}) => {
  await page.goto("/memories");
  await page.getByRole("button", { name: "Sports", exact: true }).click();
  const pictures = page.getByRole("button", { name: /^View photograph/ });
  await expect(pictures).toHaveCount(2);
  const opener = pictures.first();
  await opener.focus();
  await page.keyboard.press("Enter");

  const viewer = page.getByRole("dialog", { name: "Photograph viewer" });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole("img")).toHaveAttribute(
    "src",
    "/photos/playground.jpg",
  );
  await page.keyboard.press("ArrowLeft");
  await expect(viewer.getByRole("img")).toHaveAttribute(
    "src",
    "/photos/night-pitch.jpg",
  );
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByRole("img")).toHaveAttribute(
    "src",
    "/photos/playground.jpg",
  );
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(opener).toBeFocused();
  await page.getByRole("button", { name: "All photographs" }).click();
  await expect(pictures).toHaveCount(11);
});

test("mobile navigation reaches the complete photo collection without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.click();
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Memories" })
    .click();
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toHaveAttribute("aria-expanded", "false");
  for (const photo of await page
    .getByRole("button", { name: /^View photograph/ })
    .all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        photo
          .locator("img")
          .evaluate((img) => (img as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
