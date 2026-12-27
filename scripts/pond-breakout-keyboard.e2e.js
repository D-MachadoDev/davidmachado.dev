// Start a blank Playwright CLI session with the local Vite server on port 5173.
async (page) => {
  const base = page.url() === "about:blank" ? "http://127.0.0.1:5173" : page.url();
  const home = new URL("/es", base);
  if (!["127.0.0.1", "localhost", "[::1]"].includes(home.hostname)) {
    throw new Error("Run keyboard checks against a local server.");
  }
  const localOnly = (context) => context.route("**/*", (route) =>
    new URL(route.request().url()).origin === home.origin ? route.fallback() : route.abort("blockedbyclient"),
  );
  await localOnly(page.context());
  await page.setViewportSize({ width: 1440, height: 900 });

  const waitReadyBoard = async () => {
    await page.goto(home.href);
    const board = page.getByRole("img", { name: /^Minijuego Rompebloques/ });
    await board.waitFor();
    await page.waitForFunction(() => {
      const canvas = document.querySelector("main .pond-breakout canvas");
      const context = canvas?.getContext("2d");
      if (!canvas || !context) return false;
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      return pixels.some((value, index) => index % 4 === 3 && value > 0);
    }, undefined, { timeout: 5000 });
    if (!(await page.getByText("Rompebloques", { exact: true }).isVisible())) {
      throw new Error("The friendly visible title must be shown on load.");
    }
    if (!(await page.getByText("pulsa Espacio, Izquierda o Derecha", { exact: true }).count())) {
      throw new Error("The visible board must be ready before testing keyboard controls.");
    }
    if (!(await page.getByText("← → o Espacio", { exact: true }).isVisible())) {
      throw new Error("The visible control hint must be shown while ready.");
    }
    return board;
  };

  // The breakpoints change in the same document, even when the board held focus.
  const initialBoard = await waitReadyBoard();
  await initialBoard.focus();
  for (const width of [1279, 1280, 375]) {
    await page.setViewportSize({ width, height: 812 });
    await initialBoard.waitFor({ state: width === 1280 ? "visible" : "detached" });
  }
  await page.setViewportSize({ width: 375, height: 320 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.scrollY > 0);

  const tablet = await page.context().browser().newContext({
    viewport: { width: 1440, height: 900 }, hasTouch: true, serviceWorkers: "block",
  });
  try {
    await localOnly(tablet);
    const touchPage = await tablet.newPage();
    await touchPage.goto(home.href);
    await touchPage.getByText(/Medellín, Colombia \/ \d/).waitFor();
    if (await touchPage.locator(".pond-breakout").count()) {
      throw new Error("The game mounted on a wide touch screen.");
    }
  } finally {
    await tablet.close();
  }

  // Keep focus while scrolling the board completely out of a short desktop viewport.
  await page.setViewportSize({ width: 1440, height: 900 });
  const offscreen = await waitReadyBoard();
  await offscreen.focus();
  await page.setViewportSize({ width: 1440, height: 180 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForFunction(() => {
    const canvas = document.querySelector(".pond-breakout canvas");
    return canvas === document.activeElement && canvas.getBoundingClientRect().top >= innerHeight;
  });
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.scrollY > 0);
  if (await page.getByText(/^nivel \d+$/).count()) {
    throw new Error("Space started a round while the focused canvas was off screen.");
  }
  await page.setViewportSize({ width: 1440, height: 900 });

  // 1. Ver proyectos keeps Enter (L-008) even with the board visible.
  await waitReadyBoard();
  const projects = page.getByRole("link", { name: "Ver proyectos", exact: true });
  await projects.focus();
  await page.keyboard.press("Enter");
  await page.waitForFunction(
    () => location.pathname === "/es/projects" || document.activeElement?.tagName === "CANVAS",
    undefined,
    { timeout: 5000 },
  );
  const navigation = await page.evaluate(() => ({
    path: location.pathname,
    focus: document.activeElement?.tagName,
  }));
  if (navigation.path !== "/es/projects" || navigation.focus === "CANVAS") {
    throw new Error(`Enter on Ver proyectos reached ${navigation.path}, focus: ${navigation.focus}.`);
  }
  await page.getByRole("heading", { name: "Proyectos", exact: true }).waitFor();

  // 2. Enter on focused board launches the game and keeps focus on it.
  const board = await waitReadyBoard();
  await board.focus();
  await page.keyboard.press("Enter");
  await page.getByText(/^nivel \d+$/).waitFor({ state: "attached", timeout: 5000 });
  if (new URL(page.url()).pathname !== "/es" || !(await board.evaluate(
    (canvas) => canvas === document.activeElement,
  ))) {
    throw new Error("Enter on the board must launch the game and keep focus on it.");
  }

  // 3. Space without prior click launches the game instead of scrolling.
  await waitReadyBoard();
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await page.keyboard.press(" ");
  await page.getByText(/^nivel \d+$/).waitFor({ state: "attached", timeout: 5000 });
  const scrollAfter = await page.evaluate(() => window.scrollY);
  if (scrollAfter !== scrollBefore) {
    throw new Error(`Space scrolled page from ${scrollBefore} to ${scrollAfter}.`);
  }

  // 4. Escape releases global keyboard capture until the board is focused again.
  const boardEsc = await waitReadyBoard();
  await page.keyboard.press("Escape");
  await page.keyboard.press(" ");
  await page.waitForTimeout(150);
  if (await page.getByText(/^nivel \d+$/).count()) {
    throw new Error("Space launched the game even after Escape released keyboard control.");
  }
  await boardEsc.focus();
  await page.keyboard.press("ArrowRight");
  await page.getByText(/^nivel \d+$/).waitFor({ state: "attached", timeout: 5000 });

  // Escape freezes an active round; focus alone must not resume it.
  await page.keyboard.press("Escape");
  const paused = await page.locator(".pond-breakout").innerText();
  if (!paused.includes("Pausa · enfoca el tablero")) {
    throw new Error("Escape must explain how to resume an active round.");
  }
  await page.waitForTimeout(200);
  const frozenCanvas = await boardEsc.evaluate((canvas) => canvas.toDataURL());
  await page.waitForTimeout(2600);
  if ((await page.locator(".pond-breakout").innerText()) !== paused ||
      (await boardEsc.evaluate((canvas) => canvas.toDataURL())) !== frozenCanvas) {
    throw new Error("The paused round changed while the keyboard was released.");
  }
  await boardEsc.focus();
  await page.waitForTimeout(150);
  if ((await page.locator(".pond-breakout").innerText()) !== paused) {
    throw new Error("Tab focus alone resumed the round.");
  }
  await page.keyboard.press(" ");
  if (await page.getByText("Pausa · enfoca el tablero", { exact: false }).count()) {
    throw new Error("Space on the focused board did not resume the paused round.");
  }

  // A dialog's Escape belongs to that dialog; the visible game stays available.
  for (const label of ["Contacto", "Buscar"]) {
    await waitReadyBoard();
    await page.getByRole("button", { name: new RegExp(`^${label}$`, "i") }).first().click();
    await page.getByRole("dialog").first().waitFor();
    if (label === "Buscar") {
      const field = page.getByRole("dialog").getByRole("combobox");
      await field.focus();
      await page.keyboard.type("a b");
      if ((await field.inputValue()) !== "a b" || await page.getByText(/^nivel \d+$/).count()) {
        throw new Error("Typing in search must keep letters and spaces in the field.");
      }
    }
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").first().waitFor({ state: "hidden" });
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press("ArrowRight");
    await page.getByText(/^nivel \d+$/).waitFor({ state: "attached", timeout: 5000 });
  }

  // 5. ArrowRight without prior click starts with a single press.
  await waitReadyBoard();
  await page.keyboard.press("ArrowRight");
  await page.getByText(/^nivel \d+$/).waitFor({ state: "attached", timeout: 5000 });

  // 6. ArrowLeft without prior click starts with a single press.
  await waitReadyBoard();
  await page.keyboard.press("ArrowLeft");
  await page.getByText(/^nivel \d+$/).waitFor({ state: "attached", timeout: 5000 });

  return "PASS: keyboard launch (Space/ArrowLeft/ArrowRight), pause/resume, dialogs, L-008 Enter and refocus verified.";
}
