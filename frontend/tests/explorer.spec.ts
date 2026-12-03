import { expect, test } from "@playwright/test";
import source from "../public/estate-map.json";
import {normalizeEstateMap} from "../app/explore/estate-source";
import {makeModel} from "../app/explore/model";
import {buildings, schematicUnits} from "../app/explore/layout-data";

const site = (baseURL: string | undefined) =>
  process.env.KHE_WEB_URL ?? baseURL ?? "http://127.0.0.1:3207";
const flat = (n: number) => String(n).padStart(2, "0");

test("all twelve shells follow the drawing, with both staircases and every flat on the opposite face", () => {
  const map = normalizeEstateMap(source as unknown as Parameters<typeof normalizeEstateMap>[0]);
  const inventory = buildings.flatMap(schematicUnits);
  const model = makeModel(map, null, inventory, [], false);
  const plan = makeModel(map, null, inventory, [], true);
  const xs = source.boundary.map(([x]) => x), zs = source.boundary.map(([,z]) => z);
  const width = Math.max(...xs) - Math.min(...xs), depth = Math.max(...zs) - Math.min(...zs);
  const scale = Math.min(855 / width, 350 / depth);
  expect(map.buildings.map(b => b.id)).toEqual(buildings);
  for (const b of map.buildings) {
    const traced = source.buildings.find(t => t.id === b.id)!;
    const a = traced.rotation * Math.PI / 180;
    expect(b.x).toBeCloseTo((traced.x - Math.min(...xs) - width / 2) * scale);
    expect(b.z).toBeCloseTo((traced.y - Math.min(...zs) - depth / 2) * scale);
    expect(b.width).toBeCloseTo(traced.width * scale);
    expect(b.depth).toBeCloseTo(traced.height * scale);
    expect(b.angle).toBeCloseTo(a);
    const drawingZ = (x: number, z: number) => (z - b.z) * Math.cos(a) - (x - b.x) * Math.sin(a);
    const roof = model.filter(f => f.building === b.id && f.vertices.every(v => v[1] === 24.4));
    expect(roof).toHaveLength(2);
    for (const face of roof) {
      for (const [x,,z] of face.vertices) {
        expect(Math.abs(drawingZ(x, z))).toBeCloseTo(b.depth * 1.03 / 2);
      }
    }
    const steps = plan.filter(f => f.building === b.id && f.vertices.every(v => v[1] === 0.45));
    expect(steps).toHaveLength(2);
    for (const step of steps) {
      const outerEdge = Math.min(...step.vertices.map(([x,,z]) => drawingZ(x, z)));
      expect(outerEdge).toBeCloseTo(-b.depth / 2 - 1.8);
    }
    const windows = model.filter(f => f.building === b.id && f.window);
    expect(windows).toHaveLength(20);
    for (const face of windows) {
      for (const [x,,z] of face.vertices) {
        expect(drawingZ(x, z)).toBeCloseTo(-b.depth / 2 - 0.08);
      }
    }
  }
});

test("the schematic fallback renders all 240 live windows and opens the office from its ground view", async ({
  page,
  baseURL,
}) => {
  const inventory = Array.from(
    { length: 12 },
    (_, i) => "B-" + flat(i + 1),
  ).flatMap((building) =>
    Array.from({ length: 20 }, (_, i) => ({
      building,
      flat: flat(i + 1),
      floor: Math.floor((i % 10) / 2) + 1,
      portion: i < 10 ? "RIGHT" : "LEFT",
      side: i % 2 ? "LEFT" : "RIGHT",
      kind: building === "B-06" && i === 0 ? "OFFICE" : "RESIDENTIAL",
    })),
  );
  await page.route("**/api/units", (r) => r.fulfill({ json: inventory }));
  await page.route("**/api/vacancies", (r) => r.fulfill({ json: [] }));
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, ...args: any[]) {
      if (args[0] === "webgl2") return null;
      return Reflect.apply(original, this, args);
    } as typeof original;
  });
  await page.goto(site(baseURL) + "/explore");
  await expect(page.getByRole("button",{name:"Retry WebGL"})).toBeVisible();
  await page.getByRole("button",{name:"Ground",exact:true}).click();
  for (let b = 1; b <= 12; b++) {
    const building = "B-" + flat(b);
    await page.getByRole("combobox",{name:"Building",exact:true}).selectOption(building);
    const facade = page.locator('[data-window^="' + building + '-"]');
    await expect(facade).toHaveCount(20);
    const windows = await facade.evaluateAll((nodes) =>
      Object.fromEntries(nodes.map((element) => {
        const node = element as SVGPolygonElement;
        const horizontalCenter = Array.from(node.points, p => p.x)
          .reduce((sum, x) => sum + x, 0) / node.points.length;
        return [node.dataset.window, horizontalCenter];
      })),
    );
    for (let floor = 1; floor <= 5; floor++) {
      const id = "B-" + flat(b) + "-",
        rightEven = floor * 2;
      const positions = [
        rightEven + 10,
        rightEven + 9,
        rightEven,
        rightEven - 1,
      ].map((n) => windows[id + flat(n)]);
      expect(positions).toEqual([...positions].sort((a, b) => a - b));
    }
  }
  await page.getByRole("combobox",{name:"Building",exact:true}).selectOption("B-06");
  await page
    .locator('[data-window="B-06-01"]')
    .click({ position: { x: 3, y: 3 } });
  await expect(page.locator(".khe-flat-detail")).toContainText(
    "Society office · B-06, first floor, right portion, right of the staircase.",
  );
});

test("each of the 60 floors follows the two-staircase rule, including the office", async ({
  page,
  baseURL,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/units", (r) => r.fulfill({ status: 503 }));
  await page.route("**/api/vacancies", (r) => r.fulfill({ json: [] }));
  await page.goto(site(baseURL) + "/explore");
  await expect(
    page.getByRole("button", { name: "Inspect B-12" }),
  ).toBeVisible();
  const buildingSelect = page.getByRole("combobox", {
    name: "Building",
    exact: true,
  });
  const floorSelect = page.getByRole("combobox", {
    name: "Floor",
    exact: true,
  });
  for (let b = 1; b <= 12; b++) {
    await buildingSelect.selectOption("B-" + flat(b));
    for (let floor = 1; floor <= 5; floor++) {
      await floorSelect.selectOption(String(floor));
      const rightEven = floor * 2,
        leftEven = rightEven + 10;
      const plan = page.locator(".khe-front-plan");
      await expect(plan.locator("[data-unit] strong")).toHaveText(
        [leftEven, leftEven - 1, rightEven, rightEven - 1].map(flat),
      );
      await expect(plan.locator(".khe-staircase")).toHaveCount(2);
      await expect(plan.locator(".is-office")).toHaveCount(
        b === 6 && floor === 1 ? 1 : 0,
      );
      if (b === 6 && floor === 1) {
        const office = plan.getByRole("button", {name:/01\s*Office/i});
        await expect(office).toHaveAccessibleDescription("Right of staircase");
        await office.click();
        await expect(page.locator(".khe-flat-detail")).toContainText(
          "B-06, first floor, right portion, right of the staircase",
        );
      }
    }
  }
});

test("published vacancies and withheld flat numbers appear at the permitted level", async ({
  page,
  baseURL,
}) => {
  await page.route("**/api/units", (r) => r.fulfill({ status: 503 }));
  await page.route("**/api/vacancies", (r) =>
    r.fulfill({
      json: [
        {
          building: "B-03",
          flat: "11",
          floor: 1,
          portion: "LEFT",
          side: "RIGHT",
          verifiedOn: "2026-11-01",
          expiresOn: "2026-12-01",
        },
        {
          building: "B-03",
          flat: null,
          floor: 1,
          portion: "RIGHT",
          side: null,
          verifiedOn: "2026-11-02",
          expiresOn: "2026-12-02",
        },
      ],
    }),
  );
  await page.goto(site(baseURL) + "/explore?building=B-03&floor=1&flat=11");
  await expect(page.getByRole("heading", { name: "B-03" })).toBeVisible();
  await expect(page.locator(".khe-flat-detail")).toContainText("Flat 11");
  await expect(page.locator(".khe-flat-detail")).toContainText("Approved rental verified");
  await expect(page.locator(".is-listed")).toHaveCount(1);
  await expect(page.locator(".is-listed")).toHaveAttribute("data-unit", "11");
  await expect(page.locator(".khe-rental-detail li")).toHaveText([
    "Left portion, Flat 11 · Verified 2026-11-01",
    "Right portion · Verified 2026-11-02",
  ]);
});

test("model, plan and ground viewpoints are keyboard accessible", async ({
  page,
  baseURL,
}) => {
  await page.route("**/api/units", (r) => r.fulfill({ status: 503 }));
  await page.route("**/api/vacancies", (r) => r.fulfill({ status: 503 }));
  await page.goto(site(baseURL) + "/explore");
  await page.getByRole("button", { name: "Plan", exact: true }).click();
  const b01 = page.getByRole("button", { name: "Inspect B-01" });
  await b01.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "B-01" })).toBeVisible();
  await page.getByRole("button", { name: "Ground", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Viewpoint" })
    .selectOption("Gate 1");
  await expect(page.getByText("Conceptual ground view")).toBeVisible();
  await page.getByRole("button", { name: "Model", exact: true }).click();
  await page.getByRole("button", { name: "Zoom in" }).click();
  await page.getByRole("button", { name: "Reset view" }).click();
  await expect(
    page.getByRole("button", { name: "Inspect B-12" }),
  ).toBeVisible();
  await expect(
    page.getByText("Rental updates are unavailable.", { exact: false }),
  ).toBeVisible();
});

test("mobile selects the 2D plan and retains the four-flat front view", async ({
  page,
  baseURL,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.route("**/api/units", (r) => r.fulfill({ status: 503 }));
  await page.route("**/api/vacancies", (r) => r.fulfill({ json: [] }));
  await page.goto(site(baseURL) + "/explore");
  await expect(
    page.getByRole("button", { name: "Plan", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".khe-front-plan [data-unit] strong")).toHaveText([
    "12",
    "11",
    "02",
    "01",
  ]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});
