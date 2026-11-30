import { expect,test } from "@playwright/test";

test("a resident can display and revoke a local pass without sending its QR to an external service",async({page})=>{
  const token="00000000-0000-4000-8000-000000000001";
  let status="";
  await page.route("**/api/**",async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==="/api/me")return route.fulfill({json:{id:1,fullName:"Test resident",phone:"01700000000",role:"RESIDENT",status:"ACTIVE",building:"B-03",flat:"03"}});
    if(path==="/api/csrf")return route.fulfill({json:{headerName:"X-CSRF-TOKEN",token:"fixture"}});
    if(path==="/api/resident/services")return route.fulfill({json:{visitorPreview:true,contacts:[],reports:[],notifications:[],
      passes:status?[{id:1,status,expiresAt:"2026-12-01T10:00:00Z"}]:[]}});
    if(path==="/api/resident/services/passes"){
      expect(route.request().postDataJSON()).toEqual({minutes:30});status="VALID";
      return route.fulfill({status:201,json:{id:1,token}});
    }
    if(path==="/api/resident/services/passes/1/revoke"){status="REVOKED";return route.fulfill({status:204});}
    return route.fulfill({json:{}});
  });
  const outside:string[]=[];
  page.on("request",r=>{if(r.url().includes(token))outside.push(r.url());});
  await page.goto("/portal");
  await page.getByRole("button",{name:"Services",exact:true}).click();
  await page.getByRole("combobox",{name:"Service",exact:true}).selectOption("Visitor passes");
  await page.getByRole("button",{name:"Create local pass"}).click();
  await expect(page.getByText(token,{exact:true})).toBeVisible();
  await expect(page.locator("svg").filter({has:page.locator("title",{hasText:"Local visitor pass token"})})).toHaveCount(1);
  await page.getByRole("button",{name:"Revoke pass"}).click();
  await expect(page.getByText(token,{exact:true})).toHaveCount(0);
  await expect(page.getByText(/Revoked · Expires/)).toBeVisible();
  expect(outside).toEqual([]);
});
