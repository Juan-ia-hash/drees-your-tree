import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1080, height: 760 },
  });
  page.on("pageerror", (e) => console.log(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await page.goto("http://127.0.0.1:4173/3d");
  page.setDefaultTimeout(12000);
  await page.locator("input").fill("Juan");
  await page.getByText("Crear mi árbol").click();
  await page.locator("canvas").waitFor({ timeout: 9000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: "room-test.jpg" });
  await page.mouse.click(243,345); await page.getByLabel("Póster",{exact:true}).waitFor(); await page.waitForTimeout(600); await page.mouse.move(690,400);await page.mouse.down();await page.mouse.move(750,405,{steps:8});await page.mouse.up(); await page.getByText("Cerrar",{exact:true}).click(); await page.getByLabel("Alejar cámara").click();
  await page.getByText("Decorar cuarto").click();
  await page.getByRole("button",{name:"Cuarto",exact:true}).click(); await page.getByLabel("Color de las paredes").fill("#448877");
  await page.getByText("Pósteres").click();
  await page.locator("input[type=file]").setInputFiles("room-test.jpg");
  await page.locator(".crop img").waitFor();
  await page.waitForTimeout(550);
  await page.getByText("Aplicar", { exact: true }).click();
  await page.locator(".prints > img").waitFor();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "poster-test.jpg" });
  await page.getByText("Cerrar").click();
  await page.waitForTimeout(1100);
  await page.reload();
  await page.getByText("Decorar cuarto").click();
  await page.getByText("Pósteres").click();
  await page.locator(".prints > img").waitFor();
  await page.getByText("Cerrar").click();
  await page.getByText("Vista previa").click();
  await page.getByText("Volver al editor").click();
  await page.mouse.move(510, 400);
  await page.mouse.down();
  await page.mouse.move(620, 410);
  await page.mouse.up();
  await page.mouse.click(243,345); await page.getByLabel("Póster",{exact:true}).waitFor(); await page.waitForTimeout(600); await page.mouse.move(690,400);await page.mouse.down();await page.mouse.move(750,405,{steps:8});await page.mouse.up(); await page.getByText("Cerrar",{exact:true}).click(); await page.getByLabel("Alejar cámara").click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "angle-test.jpg" });
} finally {
  await browser.close();
}

