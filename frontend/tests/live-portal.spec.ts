import { randomInt, randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

const officePhone = process.env.KHE_TEST_OFFICE_PHONE;
const officePassword = process.env.KHE_TEST_OFFICE_PASSWORD;
test.skip(
  !officePhone || !officePassword,
  "Requires a disposable API with a local super administrator.",
);
async function signIn(page: Page, phone: string, password: string, otp?:string) {
  await page.getByLabel("Phone number", { exact: true }).fill(phone);
  await page.getByLabel("Password", { exact: true }).fill(password);
  if (otp) {
    await page.getByText("Staff authenticator",{exact:true}).click();
    await page.getByLabel("Six-digit authenticator code").fill(otp);
  }
  await page
    .locator("form")
    .getByRole("button", { name: "Sign in", exact: true })
    .click();
}
test("office verification, rental publication, maintenance and sandbox receipt use live Spring records", async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(150000);
  const visitor = await browser.newContext({ baseURL });
  const office = await browser.newContext({ baseURL });
  try {
    const resident = await visitor.newPage(),
      admin = await office.newPage();
    resident.setDefaultTimeout(12000); admin.setDefaultTimeout(12000);
    const phone = "017" + String(randomInt(10000000, 99999999));
    const name = "Test resident " + randomUUID().slice(0, 6);
    const password = "Test-" + randomUUID();
    await resident.goto("/portal");
    await resident
      .getByRole("button", { name: "Register", exact: true })
      .click();
    await resident.getByLabel("Full name").fill(name);
    await resident.getByLabel("Phone number").fill(phone);
    await resident
      .getByLabel("Password (at least 12 characters)")
      .fill(password);
    await resident.getByRole("combobox", { name: "Building", exact: true }).selectOption("B-06");
    const flats = resident.getByLabel("Flat and staircase");
    await expect(flats.locator("option[value='01']")).toHaveCount(0);
    await flats.selectOption("11");
    await expect(flats.locator("option:checked")).toContainText(
      "Left portion · right of stairs",
    );
    await resident
      .getByLabel("Details for office verification")
      .fill("Disposable browser test application.");
    await resident.getByRole("checkbox").check();
    await resident
      .getByRole("button", { name: "Submit for verification" })
      .click();
    await expect(resident.getByRole("status")).toContainText("submitted");
    await admin.goto("/admin");
    await signIn(admin, officePhone!, officePassword!, process.env.KHE_TEST_OFFICE_OTP);
    await admin
      .getByRole("button", { name: "Applications", exact: true })
      .click();
    admin.on("dialog", (dialog) => dialog.accept());
    await admin
      .locator("article")
      .filter({ hasText: name })
      .getByRole("button", { name: "Approve", exact: true })
      .click();
    await expect(admin.getByText("Application reviewed.")).toBeVisible();
    await signIn(resident, phone, password);
    await expect(
      resident.getByRole("heading", { name: "Welcome, " + name + "." }),
    ).toBeVisible();
    await admin.getByRole("button", { name: "Buildings", exact: true }).click();
    await admin.getByRole("combobox", { name: "Building", exact: true }).selectOption("B-06");
    await admin.getByLabel("Flat and staircase").selectOption("01");
    await expect(
      admin.getByText(/Flat 01.*Society office/, { exact: false }).last(),
    ).toBeVisible();
    await expect(
      admin.getByRole("button", { name: "Save settings" }),
    ).toHaveCount(0);
    await admin.getByLabel("Flat and staircase").selectOption("02");
    await admin
      .getByLabel("Internal availability")
      .selectOption("AVAILABLE_FOR_RENT");
    await admin.getByLabel("Listing expiry").fill("2099-01-01");
    await admin.getByLabel("Publish rental availability").check();
    await admin.getByLabel("Show flat number publicly").check();
    await admin.getByRole("button", { name: "Save settings" }).click();
    await expect(admin.getByText("Vacancy settings saved.")).toBeVisible();
    const rentals = await visitor.newPage();
    await rentals.goto("/find-a-home");
    await expect(rentals.getByText("B-06 · Flat 02")).toBeVisible();
    await expect(
      rentals.getByText(/Floor 1 · Right portion · Left of stairs/),
    ).toBeVisible();
    await resident
      .getByRole("button", { name: "Maintenance", exact: true })
      .click();
    await resident.getByLabel("Title", { exact: true }).fill("Test tap");
    await resident
      .getByLabel("Description")
      .fill("Dripping tap for the maintenance workflow.");
    await resident.getByRole("combobox",{name:"Priority",exact:true}).selectOption("HIGH");
    await resident.locator('input[name="photos"]').setInputFiles({
      name:"tap.png",mimeType:"image/png",
      buffer:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jGQAAAABJRU5ErkJggg==","base64")
    });
    await resident.getByRole("button", { name: "Submit request" }).click();
    await expect(
      resident.getByRole("heading", { name: "Test tap" }),
    ).toBeVisible();
    await admin
      .getByRole("button", { name: "Maintenance", exact: true })
      .click();
    const serviceRequest=admin.locator("article").filter({has:admin.getByRole("heading",{name:"Test tap",exact:true})});
    await serviceRequest.getByLabel("New status").selectOption("RESOLVED");
    await serviceRequest.getByLabel("Response").fill("Test response");
    await expect(serviceRequest.getByLabel("Request priority")).toHaveValue("HIGH");
    await serviceRequest.getByRole("combobox",{name:"Assigned staff"}).selectOption({index:1});
    const photoUrl = await serviceRequest.getByRole("link",{name:"View photograph 1"}).getAttribute("href");
    expect((await admin.request.get(photoUrl!)).headers()["content-type"]).toMatch(/image\/jpeg/);
    expect((await resident.request.get(photoUrl!)).status()).toBe(403);
    await serviceRequest.getByRole("button", { name: "Save update" }).click();
    await expect(admin.getByText("Response saved.")).toBeVisible();
    await admin.getByRole("button",{name:"Notices & events"}).click();
    await admin.getByRole("combobox",{name:"Content type"}).selectOption("EVENT");
    await admin.getByLabel("Category",{exact:true}).fill("Estate meeting");
    await admin.getByLabel("Title",{exact:true}).fill("Resident meeting");
    await admin.getByLabel("Description",{exact:true}).fill("Monthly gathering in the office.");
    await admin.getByLabel("Starts at (Dhaka time)").fill("2099-02-01T00:30");
    await admin.getByLabel("Ends at (Dhaka time)").fill("2099-02-02T09:30");
    await admin.getByLabel("Accept resident RSVPs").check();
    await admin.getByLabel("Publish on schedule").check();
    await admin.getByRole("button",{name:"Save event"}).click();
    await expect(admin.getByText("Content saved.")).toBeVisible();
    await resident.getByRole("button",{name:"Events",exact:true}).click();
    await resident.getByRole("button",{name:"Show calendar"}).click();
    await resident.getByLabel("Calendar month").fill("2099-02");
    await resident.getByRole("button",{name:"2099-02-02, 1 event"}).click();
    await resident.getByRole("button",{name:"RSVP to attend"}).click();
    await expect(resident.getByText("Your attendance is confirmed.")).toBeVisible();
    await resident.getByRole("button",{name:"Cancel my RSVP"}).click();
    await expect(resident.getByText("Your RSVP was cancelled.")).toBeVisible();
    await admin.getByRole("button", { name: "Finance", exact: true }).click();
    await admin.getByLabel("Summary month").fill("2099-03");
    await admin.getByLabel("Total society income (BDT)").fill("2500.00");
    await admin.getByLabel("Total society expenses (BDT)").fill("600.25");
    await admin.getByLabel("I approve these totals").check();
    await admin.getByRole("button",{name:"Save monthly summary"}).click();
    await expect(admin.getByText("Summary saved.")).toBeVisible();
    await admin.getByRole("combobox", { name: "Building", exact: true }).selectOption("B-06");
    await admin.getByLabel("Flat and staircase").selectOption("11");
    await admin.getByLabel("Billing month",{exact:true}).fill("2026-11");
    await admin.getByLabel("Due date",{exact:true}).fill("2026-12-01");
    await admin.getByLabel("Line description").fill("Sandbox test");
    await admin.getByLabel("Amount in BDT").fill("100.25");
    await admin.getByRole("button", { name: "Issue sandbox invoice" }).click();
    await expect(admin.getByText("Sandbox invoice issued.")).toBeVisible();
    await resident.getByRole("button", { name: "Bills & payments" }).click();
    await expect(resident.getByText(/Net BDT 1899.75/)).toBeVisible();
    await resident.getByRole("button", { name: "Run sandbox payment" }).click();
    await resident.getByRole("button", { name: "View receipt" }).click();
    await expect(resident.getByText("Total BDT 100.25")).toBeVisible();
    await expect(resident.getByText(/Sandbox reference/)).toBeVisible();
    const downloading = resident.waitForEvent("download");
    await resident.getByRole("link", { name: "Download PDF" }).click();
    const receipt = await downloading;
    expect(receipt.suggestedFilename()).toMatch(/\.pdf$/);
    const bytes = await receipt.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of bytes!) chunks.push(Buffer.from(chunk));
    expect(Buffer.concat(chunks).subarray(0, 5).toString()).toBe("%PDF-");
    await resident.getByRole("button",{name:"My flat",exact:true}).click();
    await resident.getByRole("button",{name:"Show resident ID"}).click();
    const card=resident.getByRole("article",{name:"Resident identification card"});
    await expect(card).toContainText(name);
    await expect(card).toContainText("B-06 · Flat 11");
    await expect(card).not.toContainText(phone);
    await resident
      .getByRole("button", { name: "Maintenance", exact: true })
      .click();
    await expect(resident.getByText(/Test response/)).toBeVisible();
    await resident.getByRole("button",{name:"Heritage",exact:true}).click();
    await resident.getByLabel("Year",{exact:true}).fill("1997");
    await resident.getByLabel("Title",{exact:true}).fill("Test planting day");
    await resident.getByLabel("Memory or milestone").fill("Neighbours planted trees near the field.");
    await resident.getByLabel("Source for the office").fill("Private verification note");
    await resident.getByRole("button",{name:"Submit contribution"}).click();
    await expect(resident.getByText("Contribution submitted for verification.")).toBeVisible();
    await admin.getByRole("button",{name:"Heritage",exact:true}).click();
    const contribution=admin.locator("article").filter({hasText:"Test planting day"});
    await contribution.getByText("Review contribution").click();
    await contribution.getByLabel("Publication decision").selectOption("PUBLISHED");
    await contribution.getByRole("button",{name:"Save review"}).click();
    await expect(admin.getByText("Review saved.")).toBeVisible();
    await rentals.goto("/about");
    await expect(rentals.getByText(/Test planting day/)).toBeVisible();
    await expect(rentals.getByText("Private verification note")).toHaveCount(0);
    await admin.getByRole("button", { name: "Settings", exact: true }).click();
    const account = admin.getByRole("combobox", { name: "Resident", exact: true });
    const id = await account
      .locator("option")
      .filter({ hasText: name })
      .getAttribute("value");
    await account.selectOption(id!);
    await admin.getByText("Password recovery",{exact:true}).click();
    await admin.getByLabel("I verified this resident").check();
    await admin.getByRole("button",{name:"Issue one-time recovery code"}).click();
    const code=await admin.locator("details code").innerText();
    const guest=await browser.newContext({baseURL});
    try {
      const reset=await guest.newPage();
      await reset.goto("/portal");
      await reset.getByRole("button",{name:"Recover account"}).click();
      await reset.getByLabel("Phone number").fill(phone);
      await reset.getByLabel("Recovery code").fill(code);
      const nextPassword="Recovered-"+randomUUID();
      await reset.getByLabel("Password (at least 12 characters)").fill(nextPassword);
      await reset.getByRole("button",{name:"Reset password"}).click();
      await expect(reset.getByText("Password reset. Sign in with your new password.")).toBeVisible();
      await signIn(reset,phone,nextPassword);
      await expect(reset.getByRole("button",{name:"Sign out"})).toBeVisible();
      await resident.reload();
      await expect(resident.getByLabel("Phone number",{exact:true})).toBeVisible();
      await signIn(resident,phone,nextPassword);
      await expect(resident.getByRole("button",{name:"Sign out"})).toBeVisible();
    } finally { await guest.close(); }
    await admin.getByLabel("Account action").selectOption("DEACTIVATE");
    await admin
      .getByLabel("Reason", { exact: true })
      .fill("Disposable test complete.");
    await admin.getByRole("button", { name: "Update account status" }).click();
    await expect(admin.getByText("Account status updated.")).toBeVisible();
    await resident.reload();
    await expect(
      resident.getByLabel("Phone number", { exact: true }),
    ).toBeVisible();
  } finally {
    await visitor.close();
    await office.close();
  }
});
