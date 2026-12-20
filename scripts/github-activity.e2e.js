// Open the local site in a Playwright CLI session, then run:
// playwright-cli run-code --filename=scripts/github-activity.e2e.js
async (page) => {
  const about = new URL("/es/about", page.url()).href;
  const touch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const results = [];

  for (const width of touch ? [375] : [320, 375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      await page.goto(about);
      const card = page.getByRole("region", { name: "Actividad en GitHub" });
      const showYear = card.getByRole("button", { name: "Ver año completo" });
      await showYear.waitFor();

      const geometry = () => card.evaluate((section) => {
        const control = section.querySelector("button[aria-controls]");
        const viewport = document.getElementById(control.getAttribute("aria-controls"));
        const days = Array.from(viewport.querySelectorAll("button[data-date]"));
        const bounds = viewport.getBoundingClientRect();
        const last = days.at(-1);
        return {
          dates: days.map((day) => day.dataset.date),
          tabStops: days.filter((day) => day.tabIndex === 0).length,
          scroll: viewport.scrollLeft,
          overflow: viewport.scrollWidth > viewport.clientWidth,
          lastVisible: last.getBoundingClientRect().right <= bounds.right,
          targetWidth: last.getBoundingClientRect().width,
          fontSize: getComputedStyle(last).fontSize,
          monthsAligned: days.every((day) =>
            day.getBoundingClientRect().left ===
              day.parentElement.previousElementSibling.getBoundingClientRect().left,
          ),
        };
      });

      const recent = await geometry();
      if (recent.overflow || !recent.lastVisible || recent.tabStops !== 1 ||
          recent.targetWidth !== 32 || recent.fontSize !== "14px" || !recent.monthsAligned) {
        throw new Error(`Recent activity is clipped or inaccessible at ${width}px, ${colorScheme}.`);
      }

      if (touch) {
        const latest = card.locator("button[data-date]").last();
        await latest.tap();
        const label = await latest.getAttribute("aria-label");
        if (await card.getByRole("status").textContent() !== label) {
          throw new Error("Tapping a day did not display its activity.");
        }
      }

      await showYear.press("Enter");
      const showRecent = card.getByRole("button", { name: "Volver a semanas recientes" });
      await showRecent.waitFor();
      const year = await geometry();
      if (year.dates.length <= recent.dates.length || year.dates.at(-1) !== recent.dates.at(-1) ||
          !year.lastVisible || year.scroll <= 0 || year.tabStops !== 1 || !year.monthsAligned) {
        throw new Error(`The full year did not reveal older days while retaining the latest one at ${width}px.`);
      }

      await page.keyboard.press("Tab");
      const focusedDay = () => page.evaluate(() => document.activeElement?.getAttribute("data-date"));
      if (await focusedDay() !== year.dates.at(-1)) {
        throw new Error("Tab did not enter the calendar at the latest day.");
      }
      await page.keyboard.press("ArrowLeft");
      const previousWeek = new Date(year.dates.at(-1));
      previousWeek.setUTCDate(previousWeek.getUTCDate() - 7);
      if (await focusedDay() !== previousWeek.toISOString().slice(0, 10)) {
        throw new Error("ArrowLeft did not focus the corresponding day in the previous week.");
      }
      await page.keyboard.press("Home");
      if (await focusedDay() !== year.dates[0]) throw new Error("Home did not reach the first day.");
      await page.keyboard.press("End");
      if (await focusedDay() !== year.dates.at(-1)) throw new Error("End did not reach the latest day.");
      await page.keyboard.press("Tab");
      if (await focusedDay() !== null) throw new Error("Tab should leave the calendar in one step.");

      await showRecent.press("Enter");
      await showYear.waitFor();
      const restored = await geometry();
      if (restored.overflow || restored.dates.join() !== recent.dates.join()) {
        throw new Error("Returning to recent weeks did not restore the original range.");
      }
      results.push(`PASS ${width}px ${colorScheme}: ${recent.dates.length} recent days → ${year.dates.length} annual days → recent; ${touch ? "touch and arrows" : "arrows"}.`);
    }
  }

  // A synthetic response exercises the exact count boundary without changing any bundled data.
  const browser = page.context().browser();
  const touchContext = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });
  try {
    const fixture = {
      username: "calendar-test",
      syncedAt: "2026-12-19",
      totalContributions: 1081,
      weeks: [[
        { date: "2026-12-13", level: 0, count: 0 },
        { date: "2026-12-14", level: 1, count: 1 },
        { date: "2026-12-15", level: 2, count: 4 },
        { date: "2026-12-16", level: 3, count: 77 },
        { date: "2026-12-17", level: 4, count: 999 },
        { date: "2026-12-18", level: 1 },
      ]],
    };
    for (const input of [page, await touchContext.newPage()]) {
      const isTouch = input.context() === touchContext;
      const api = "**/api/github";
      const respond = (route) => route.fulfill({ json: fixture });
      await input.route(api, respond);
      try {
        for (const colorScheme of ["light", "dark"]) {
          await input.emulateMedia({ colorScheme });
          await input.goto(about);
          const card = input.getByRole("region", { name: "Actividad en GitHub" });
          const day = (date) => card.locator(`button[data-date="2026-12-${date}"]`);
          const triple = day(17);
          await triple.waitFor();
          if ((await triple.textContent()).trim() !== "999" ||
              (await day(16).textContent()).trim() !== "77") {
            throw new Error("Contribution totals were abbreviated or lost.");
          }

          const colors = await card.evaluate((section) => {
            const luminance = (color) => {
              const rgb = color.match(/[\d.]+/g).slice(0, 3).map((part) => {
                const channel = Number(part) / 255;
                return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
              });
              return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
            };
            const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            const buttons = [...section.querySelectorAll("button[data-date]")];
            const ratios = buttons.slice(0, 5).map((button) => {
              const style = getComputedStyle(button);
              return contrast(luminance(style.color), luminance(style.backgroundColor));
            });
            const glyphs = document.createRange();
            glyphs.selectNodeContents(buttons[4]);
            const glyphWidth = glyphs.getBoundingClientRect().width;
            // The activity card overlays its accent at 1.5% over the inherited theme surface.
            const panel = section.querySelector(".github-day").closest("section");
            const pageSurface = getComputedStyle(document.body).backgroundColor;
            const focus = getComputedStyle(panel).color;
            return { ratios, glyphWidth, focusRatio: contrast(luminance(focus), luminance(pageSurface)) };
          });
          if (colors.ratios.some((ratio) => ratio < 4.5) || colors.focusRatio < 3 || colors.glyphWidth > 32) {
            throw new Error(`Calendar contrast or count fit failed: ${JSON.stringify(colors)}`);
          }

          if (isTouch) await triple.tap();
          else await triple.click();
          const selected = await triple.getAttribute("aria-label");
          const status = card.getByRole("status");
          if (await status.textContent() !== selected || await triple.getAttribute("aria-pressed") !== "true") {
            throw new Error("Selecting the day did not persist its exact count.");
          }
          if (!isTouch) {
            await day(16).hover();
            const preview = card.locator("p[aria-hidden=true]");
            if (await preview.textContent() !== await day(16).getAttribute("aria-label") ||
                await triple.getAttribute("aria-pressed") !== "true") {
              throw new Error("Hover changed the selection or previewed the wrong count.");
            }
            await card.getByRole("heading", { name: "Actividad en GitHub" }).hover();
            if (await preview.count() !== 0 || await status.textContent() !== selected) {
              throw new Error("Leaving the preview did not restore the selected amount.");
            }
            await triple.press("ArrowDown");
            if (!(await status.textContent()).startsWith("Cantidad no disponible")) {
              throw new Error("A missing count was presented as zero.");
            }
          }
          if (isTouch) await day(13).tap();
          else await triple.press("Home");
          if (!(await status.textContent()).startsWith("0 contribuciones")) {
            throw new Error("Selecting a true zero did not report zero contributions.");
          }
          results.push(`PASS ${isTouch ? "touch" : "mouse/keyboard"} ${colorScheme}: 77 and 999 exact, 999 width ${colors.glyphWidth.toFixed(2)}px, contrast ${colors.ratios.map((ratio) => ratio.toFixed(2)).join("/")}, focus against page ${colors.focusRatio.toFixed(2)}.`);
        }
      } finally {
        await input.unroute(api, respond);
      }
    }
  } finally {
    await touchContext.close();
  }

  // Verify live error resilience (502, 429, malformed JSON) keeps the valid snapshot, date, and legend,
  // and explicit Retry recovers cleanly when a valid 200 response arrives.
  const resilienceFixture = {
    username: "calendar-test",
    syncedAt: "2026-12-20",
    totalContributions: 12,
    weeks: [[
      { date: "2026-12-19", level: 1, count: 4 },
      { date: "2026-12-20", level: 2, count: 8 },
    ]],
  };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "dark" });
  const api = "**/api/github";
  let mode = "502";
  const handleMode = (route) => {
    if (mode === "502") {
      return route.fulfill({ status: 502, contentType: "application/json", body: JSON.stringify({ error: "bad gateway" }) });
    }
    if (mode === "429") {
      return route.fulfill({ status: 429, contentType: "application/json", body: JSON.stringify({ error: "rate limit" }) });
    }
    if (mode === "malformed") {
      return route.fulfill({ status: 200, contentType: "application/json", body: "{broken-json" });
    }
    return route.fulfill({ json: resilienceFixture });
  };
  await page.route(api, handleMode);
  try {
    await page.goto(about);
    const card = page.getByRole("region", { name: "Actividad en GitHub" });
    const retryBtn = card.getByRole("button", { name: "Reintentar" });
    await retryBtn.waitFor();
    const initialSynced = await card.textContent();
    if (!initialSynced.includes("No se pudo actualizar la actividad.") ||
        !initialSynced.includes("Sincronizado") ||
        !initialSynced.includes("Menos") ||
        !initialSynced.includes("Más")) {
      throw new Error("502 error did not preserve synced date and legend with localized retry status.");
    }
    for (const nextMode of ["429", "malformed"]) {
      mode = nextMode;
      await retryBtn.click();
      await card.getByRole("status").filter({ hasText: "No se pudo actualizar la actividad." }).waitFor();
      await page.waitForFunction(() => {
        const btn = [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Reintentar");
        return btn && !btn.disabled;
      });
      const text = await card.textContent();
      if (!text.includes("Sincronizado") || !text.includes("Menos") || !text.includes("Más")) {
        throw new Error(`${nextMode} error lost synced date or legend.`);
      }
    }
    mode = "ok";
    await retryBtn.click();
    await card.getByText("2026-12-20").waitFor();
    await card.getByText("Actualizado").waitFor();
    if (await retryBtn.count() !== 0) {
      throw new Error("Retry button stayed visible after live recovery.");
    }
    results.push("PASS resilience: 502, 429, and malformed JSON kept valid snapshot/date/legend; Retry recovered to 2026-12-20.");
  } finally {
    await page.unroute(api, handleMode);
  }

  return results;
}
