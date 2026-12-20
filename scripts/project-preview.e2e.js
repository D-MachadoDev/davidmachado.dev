// With the local Vite server running, open its /es page in a Playwright CLI
// session, then run: playwright-cli run-code --filename=scripts/project-preview.e2e.js
// Verifies the project showcase preview player: no MP4 request before an explicit
// click, poster before playback, visibility from frame 0, native looping, pause and
// resume, exclusive playback when switching previews, and reduced-motion behavior.
async (page) => {
  const projects = new URL("/es/projects", page.url()).href;
  const mp4Requests = [];
  const onRequest = (request) => {
    if (/\.mp4(\?|$)/i.test(request.url())) mp4Requests.push(request.url());
  };
  page.on("request", onRequest);

  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "no-preference" });
    await page.goto(projects);

    const videos = page.locator("video[data-project-demo]");
    await videos.first().waitFor();
    const count = await videos.count();
    if (count < 2) throw new Error(`Expected at least 2 project previews, got ${count}.`);
    if (mp4Requests.length !== 0) {
      throw new Error(`Expected 0 MP4 requests before click, got ${mp4Requests.length}.`);
    }

    for (let index = 0; index < count; index += 1) {
      const info = await videos.nth(index).evaluate((video) => ({
        poster: video.getAttribute("poster"),
        preload: video.getAttribute("preload"),
        autoplay: video.hasAttribute("autoplay"),
        paused: video.paused,
        opacity: getComputedStyle(video).opacity,
      }));
      if (!info.poster?.endsWith(".webp")) {
        throw new Error(`Preview ${index} is missing its WebP poster.`);
      }
      if (info.preload !== "none" || info.autoplay || !info.paused) {
        throw new Error(`Preview ${index} must be deferred and idle before click.`);
      }
      if (info.opacity !== "1") {
        throw new Error(`Preview ${index} poster/frame must be visible from frame 0.`);
      }
    }

    const playZentric = page.getByRole("button", { name: "Reproducir vista previa: Zentric", exact: true });
    await playZentric.click();
    const zentric = videos.nth(0);
    await page.waitForFunction(
      () => document.querySelectorAll("video[data-project-demo]")[0]?.dataset.previewState === "playing",
      undefined,
      { timeout: 5000 },
    );
    const playingButton = page.getByRole("button", { name: "Pausar vista previa: Zentric", exact: true });
    await playingButton.waitFor();

    const firstCheck = await zentric.evaluate((video) => ({
      loop: video.loop,
      currentTime: video.currentTime,
      opacity: getComputedStyle(video).opacity,
      paused: video.paused,
    }));
    if (!firstCheck.loop || firstCheck.paused || firstCheck.currentTime <= 0) {
      throw new Error(`Zentric did not start looping on click: ${JSON.stringify(firstCheck)}.`);
    }
    if (firstCheck.opacity !== "1") {
      throw new Error("Preview must stay fully visible while playing.");
    }

    // Keep polling past two full passes (~5.9s each) to confirm native looping.
    let wraps = 0;
    let previousTime = firstCheck.currentTime;
    const deadline = Date.now() + 16_000;
    while (Date.now() < deadline && wraps < 2) {
      await page.waitForTimeout(200);
      const sample = await zentric.evaluate((video) => ({
        currentTime: video.currentTime,
        paused: video.paused,
        state: video.dataset.previewState,
      }));
      if (sample.paused || sample.state !== "playing") {
        throw new Error("Preview stopped before completing two loops.");
      }
      if (sample.currentTime + 0.5 < previousTime) wraps += 1;
      previousTime = sample.currentTime;
    }
    if (wraps < 2) throw new Error(`Expected two complete loops, saw ${wraps}.`);

    // Pause and resume from the current position.
    await playingButton.click();
    await page.waitForFunction(
      () => document.querySelectorAll("video[data-project-demo]")[0]?.dataset.previewState === "paused",
      undefined,
      { timeout: 5000 },
    );
    const pausedTime = await zentric.evaluate((video) => video.currentTime);
    await page.getByRole("button", { name: "Continuar vista previa: Zentric", exact: true }).click();
    await page.waitForFunction(
      () => document.querySelectorAll("video[data-project-demo]")[0]?.dataset.previewState === "playing",
      undefined,
      { timeout: 5000 },
    );
    await page.waitForTimeout(400);
    const resumedTime = await zentric.evaluate((video) => video.currentTime);
    if (resumedTime <= pausedTime) {
      throw new Error(`Preview did not resume from ${pausedTime} (now ${resumedTime}).`);
    }

    // Play Faroo while Zentric is active: they must not both run.
    await page.getByRole("button", { name: "Reproducir vista previa: Faroo", exact: true }).click();
    await page.waitForFunction(
      () => {
        const list = document.querySelectorAll("video[data-project-demo]");
        return list[0]?.paused === true && list[1]?.dataset.previewState === "playing";
      },
      undefined,
      { timeout: 6000 },
    );
    const activeCount = await page.evaluate(
      () => [...document.querySelectorAll("video[data-project-demo]")].filter((video) => !video.paused).length,
    );
    if (activeCount !== 1) throw new Error(`Expected exactly one playing preview, got ${activeCount}.`);

    // Reduced motion: explicit click plays a single pass without looping.
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
    await page.goto(projects);
    await videos.first().waitFor();
    await page.getByRole("button", { name: "Reproducir vista previa: Zentric", exact: true }).click();
    await page.waitForFunction(
      () => document.querySelectorAll("video[data-project-demo]")[0]?.dataset.previewState === "playing",
      undefined,
      { timeout: 5000 },
    );
    const reduced = await zentric.evaluate((video) => ({ loop: video.loop, paused: video.paused }));
    if (reduced.loop) throw new Error("Reduced motion must disable looping for an explicit play.");
    if (reduced.paused) throw new Error("Explicit play under reduced motion did not start.");
    await zentric.evaluate((video) => video.pause());

    return "PASS: 0 MP4 requests before click, poster from frame 0, two loops, pause/resume, exclusive switch, reduced-motion single pass.";
  } finally {
    page.off("request", onRequest);
  }
}
