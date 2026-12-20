// With the local Vite server running, open its /es page in a Playwright CLI
// session, then run-code --filename=scripts/pond-breakout-keyboard.e2e.js.
async (page) => {
  const home = new URL("/es", page.url()).href;
  await page.setViewportSize({ width: 1440, height: 900 });

  const openReadyGame = async () => {
    await page.goto(home);
    const disclosure = page.getByText("Jugar Breakout", { exact: true });
    await disclosure.press("Enter");
    const board = page.getByRole("img", { name: /^Minijuego rompe el cardumen/ });
    await board.waitFor();
    await page.waitForFunction(() => {
      const canvas = document.querySelector("main details[open] canvas");
      const context = canvas?.getContext("2d");
      if (!canvas || !context) return false;
      // The board produces a frame only after the real observer reports it visible.
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      return pixels.some((value, index) => index % 4 === 3 && value > 0);
    }, undefined, { timeout: 5000 });
    if (!(await page.getByText("pulsa espacio", { exact: true }).count())) {
      throw new Error("The visible board must be ready before testing Enter.");
    }
    return board;
  };

  await openReadyGame();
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

  const board = await openReadyGame();
  await board.focus();
  await page.keyboard.press("Enter");
  // A new board chooses its starting level, so assert the running state rather than a particular level.
  await page.getByText(/^nivel \d+$/).waitFor({ state: "attached", timeout: 5000 });
  if (new URL(page.url()).pathname !== "/es" || !(await board.evaluate(
    (canvas) => canvas === document.activeElement,
  ))) {
    throw new Error("Enter on the board must launch the game and keep focus on it.");
  }

  return "PASS: Enter opened /es/projects from the link and launched the game on the focused board.";
}
