import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "vite";
const server = await createServer({
  envDir: false,
  server: { host: "127.0.0.1", port: 5196, strictPort: true },
});
await server.listen();
const browser = await chromium.launch({ channel: "msedge" });
try {
  for (const width of [1300, 390]) {
    const ctx = await browser.newContext({
      viewport: { width, height: 844 },
      hasTouch: width === 390,
    });
    let page = await ctx.newPage();
    page.setDefaultTimeout(6500);
    const start = async () => {
      page.on("pageerror", (e) => console.error(e));
      await page.goto("http://127.0.0.1:5196/");
    };
    await start();
    const click = async (name) => {
      const b = page.getByText(name, { exact: true }).first();
      if (width === 390) await b.tap();
      else await b.click();
    };
    await page.locator("input").fill("Luna");
    assert.equal(
      await page
        .getByText(/Make Christmas yours|Demo local|Create. Decorate/)
        .count(),
      0,
    );
    await page.waitForTimeout(800);
    await page.screenshot({
      path: width === 1300 ? "home-test.jpg" : "home-mobile-test.jpg",
    });
    const file = await page.screenshot({ type: "jpeg" });
    await click("Crear mi árbol");
    await page.getByText("Mis regalos (0)").waitFor();
    await click("Ver en 2D");
    assert.equal(await page.locator('[data-gift],[data-part^="g"]').count(), 0);
    assert.equal(await page.getByText("Regalos decorativos").count(), 0);
    await page.waitForTimeout(500);
    await page.screenshot({
      path: width === 1300 ? "editor-test.jpg" : "editor-mobile-test.jpg",
    });
    for (const n of [
      "Fondo",
      "Moderna",
      "Paredes",
      "Rombos",
      "Suelo",
      "Mármol",
      "Árbol",
      "Azul",
      "Luces",
      "Blancas",
      "Adornos",
      "Estrellas",

      "Tapete",
    ])
      await click(n);
    await page.locator("input[type=file]").setInputFiles({
      name: "test.jpg",
      mimeType: "image/jpeg",
      buffer: file,
    });
    await page.locator(".crop img").waitFor();
    await page.locator("[type=range]").fill("2");
    await page.waitForTimeout(300);
    const box = await page.locator(".crop").boundingBox();
    await page.mouse.move(box.x + 100, box.y + 130);
    await page.mouse.down();
    await page.mouse.move(box.x + 130, box.y + 152, { steps: 8 });
    await page.mouse.up();
    await click("Aplicar");
    await page.locator("[data-part=rug] image").waitFor();
    await page.waitForTimeout(750);
    await page.close();
    page = await ctx.newPage();
    page.setDefaultTimeout(6500);
    await start();
    await click("Ver en 2D");
    await page.locator("[data-part=rug] image").waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await click("Tapete");
    await click("Editar recorte");
    assert.equal(await page.locator("[type=range]").inputValue(), "2");
    await click("Cancelar");
    await click("Vista previa");
    await click("Volver al editor");
    console.log(width, "OK");
    await ctx.close();
  }
} finally {
  await browser.close();
  await server.close();
}
