import { expect, test, type Page } from "@playwright/test";
import axe from "axe-core";

declare global {
  interface Window { axe: typeof axe }
}

test.use({ bypassCSP: true, reducedMotion: "reduce" });
async function violations(page: Page) {
  await page.addScriptTag({content:axe.source});
  return page.evaluate(async () => {
    const results=await window.axe.run(document, {
      runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22a","wcag22aa"]},
      resultTypes:["violations"],
    });
    return results.violations.map(rule => ({
      rule:rule.id, help:rule.help, elements:rule.nodes.slice(0,4).map(node=>node.target),
    }));
  });
}

for (const route of ["/","/about","/explore","/memories","/community","/notices","/find-a-home","/events","/privacy","/terms","/accessibility","/contact","/information","/portal","/admin"]) {
  test("accessible content and controls on " + route, async ({page}) => {
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    if (route==="/portal" || route==="/admin") await expect(page.getByLabel("Phone number",{exact:true})).toBeVisible();
    await page.evaluate(()=>document.fonts.ready);
    expect(await violations(page)).toEqual([]);
  });
}

test("mobile registration and account recovery remain accessible", async ({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto("/portal");
  for (const mode of ["Register","Recover account"]) {
    await page.getByRole("button",{name:mode,exact:true}).click();
    expect(await violations(page)).toEqual([]);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
});
