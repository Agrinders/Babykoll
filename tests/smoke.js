// Clicks through every tab in every mode, with example data, and fails on any page error.
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch(), errs = [];
  const url = "file://" + path.resolve(__dirname, "../index.html");
  for (const goal of ["cycle", "ttc", "preg", "baby"]) {
    const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
    pg.on("pageerror", e => errs.push(goal + ": " + e.message));
    await pg.goto(url);
    const g = await pg.$(`[data-goal=${goal}]`) || await pg.$("[data-goal]");
    await g.click(); await pg.click("[data-wnext]"); await pg.click("[data-wm=ex]");
    await pg.waitForFunction(() => !document.getElementById("wl").classList.contains("on"), null, { timeout: 20000 });
    for (const t of ["h", "l", "g", "i"]) { await pg.click(`nav [data-go=${t}]`); await pg.waitForTimeout(150) }
    await pg.click("#fab"); await pg.waitForFunction(() => document.getElementById("sh").classList.contains("on"));
    if (!(await pg.evaluate(() => appBack()))) errs.push(goal + ": back did not close the sheet");
    await pg.click("nav [data-go=l]"); if (!(await pg.evaluate(() => appBack() && TAB === "h"))) errs.push(goal + ": back did not go to Idag");
    if (await pg.evaluate(() => appBack())) errs.push(goal + ": back on Idag should leave the app");
    if (await pg.isVisible("nav [data-go=c]")) errs.push(goal + ": Gemenskap should be hidden in the app");
    await pg.close();
  }
  await b.close();
  if (errs.length) { console.error(errs.join("\n")); process.exit(1) }
  console.log("smoke ok");
})();
