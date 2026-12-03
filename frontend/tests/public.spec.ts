import { resolve } from "node:path";
import estate from "../public/estate-map.json";
import { expect, test } from "@playwright/test";

test("Arrival responds to pointer and scroll and becomes static when motion is reduced", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator("#ch-01");
  await expect(hero.locator(".grain")).toHaveCSS("animation-name", "grain");
  await page.mouse.click(750,310);
  await page.mouse.move(800,350);
  await expect.poll(() => hero.evaluate(el => Number(el.style.getPropertyValue("--mx")))).not.toBe(0);
  await page.mouse.wheel(0,300);
  await expect.poll(() => hero.evaluate(el => Number(el.style.getPropertyValue("--p")))).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(hero.locator(".grain")).toHaveCSS("animation-name", "none");
  await expect(hero.locator("[data-depth]").first()).toHaveCSS("transform","none");
  await expect(hero.locator(".split-line > span").first()).toHaveCSS("animation-name","none");
});

test("the office pin opens the first-floor office from both maps", async ({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.locator("#ch-03").scrollIntoViewIfNeeded();
  const office = page.getByRole("link",{name:/Society office · B-06 · Flat 01/i});
  await office.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/building=B-06&floor=1&flat=01/);
  await expect(page.locator(".khe-flat-detail")).toContainText("Society office");
  await page.getByRole("combobox",{name:"Building",exact:true}).selectOption("B-07");
  await page.getByRole("button",{name:/Society office\s*B-06 · Flat 01/i}).click();
  await expect(page.locator(".khe-flat-detail")).toContainText("B-06, first floor");
});


test("the photograph and model switch works with keyboard and reduced motion", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const map = page.locator("#ch-03");
  const photo = map.getByRole("button", {name:/Photograph$/});
  await photo.focus();
  await page.keyboard.press("Enter");
  await expect(photo).toHaveAttribute("aria-pressed","true");
  await expect(map.locator(".map-photo")).toHaveCSS("opacity","1");
  await expect(map.locator(".lm-stage")).toHaveAttribute("inert","");
  await map.getByRole("button",{name:/Explorer$/}).focus();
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

test("Arrival uses a loaded estate photograph and links to the next chapter", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.getByRole("region", {name: /The Arrival/});
  await expect(hero.getByRole("heading", {level: 1})).toHaveAccessibleName("KHE \u2014 Kallyanpur Housing Estate");
  await expect(hero.locator("[data-tagline] .sr-only")).toHaveText("A little heaven in the heart of Dhaka.");
  const photo = hero.getByRole("img").locator("img");
  await expect.poll(() => photo.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator("[data-intro]")).toHaveCount(0);
  const scroll = hero.getByRole("link", {name: "Scroll to enter"});
  await scroll.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#around-the-estate$/);
  await expect(page.getByRole("heading",{name:"a quieter world awaits."})).toBeInViewport();
});

test("mobile menu contains focus and Escape returns to the trigger", async ({ page }) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/");
  const trigger = page.getByRole("button", {name:"Open navigation"});
  await trigger.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("dialog");
  await expect(menu.getByRole("button", {name:"Close navigation"})).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(menu.getByRole("link", {name:"Resident Portal"})).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(trigger).toBeFocused();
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

test("the CSS miniature preserves twelve traced footprints, the five-floor elevation and office selection",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/#ch-03");
  const map=page.locator("#ch-03");
  const scale=await map.locator(".lm-board").evaluate(el=>el.clientWidth/1000);
  for(const b of estate.buildings){
    const roof=map.getByRole("button",{name:"Inspect "+b.id,exact:true});
    const geometry=await roof.evaluate(el=>{
      const style=getComputedStyle(el.closest(".lm-box")!);
      return [style.left,style.top,style.width,style.height,style.rotate].map(parseFloat);
    });
    const expected=[(b.x-b.width/2)*scale,(b.y-b.height/2)*scale,b.width*scale,b.height*scale,b.rotation];
    geometry.forEach((n,i)=>expect(Math.abs(n-expected[i])).toBeLessThan(.6));
    await map.getByRole("group",{name:"Choose a building"}).getByRole("button",{name:b.id.slice(2),exact:true}).click();
    await expect(map.getByRole("link",{name:"Enter the 3D explorer"})).toHaveAttribute("href","/explore?building="+b.id);
    await expect(map.getByRole("link",{name:/Society office/})).toHaveCount(b.id==="B-06"?1:0);
  }
  await map.getByRole("button",{name:/Outline$/}).click();
  const labels=await map.getByRole("img",{name:/Front elevation/}).locator("text").allTextContents();
  for(let floor=1;floor<=5;floor++){
    expect(labels.slice((floor-1)*4,floor*4)).toEqual([10+floor*2,9+floor*2,floor*2,floor*2-1].map(n=>String(n).padStart(2,"0")));
  }
});

test("scroll and chapter navigation reach the map stages and gallery on desktop and mobile",async({page})=>{
  await page.setViewportSize({width:1024,height:840});
  await page.goto("/");
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(1024);
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/");
  const rail=page.getByRole("navigation",{name:"Chapters"});
  await expect(rail.getByRole("link")).toHaveCount(9);
  const map=page.locator("#ch-03");
  for(const [idx,progress] of [0,.3,.52,.79,.96].entries()){
    await map.evaluate((el,p)=>window.scrollTo({top:scrollY+el.getBoundingClientRect().top+p*(el.getBoundingClientRect().height-innerHeight),behavior:"instant"}),progress);
    await expect(map).toHaveAttribute("data-stage",String(idx));
  }
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.getByRole("button",{name:"Open navigation"}).click();
  await page.getByLabel("Jump to chapter").selectOption("ch-07");
  await expect(page).toHaveURL(/#ch-07$/);
  await expect(page.locator("#ch-07 h2")).toBeInViewport();
  await expect(page.locator("#ch-07 .memory-track")).toHaveCSS("transform","none");
});
for(const type of ["events","notices"]){
  test(type+" details follow publication changes",async({page})=>{
    let published=true;
    await page.route("**/api/"+type,r=>r.fulfill({json:published?[{id:91,title:"Published item",description:"From the society office.",category:"Community",publishAt:"2026-12-01T12:00:00Z",hasPdf:type==="notices"}]:[]}));
    await page.goto("/"+type+"/91");
    await expect(page.getByRole("heading",{level:1})).toHaveAccessibleName("Published item");
    await expect(page.getByText("From the society office.")).toBeVisible();
    if(type==="notices")await expect(page.getByRole("link",{name:"Download notice PDF"})).toHaveAttribute("href","/api/notices/91/pdf");
    published=false;
    await page.reload();
    await expect(page.getByText("This publication is unavailable.")).toBeVisible();
    await expect(page.getByRole("link",{name:"Download notice PDF"})).toHaveCount(0);
  });
}
