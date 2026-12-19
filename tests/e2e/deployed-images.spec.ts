import { test, expect } from "@playwright/test";

test("all deployed product images load in a fresh session without browser cache", async ({
  browser,
}) => {
  test.skip(
    !process.env.DESKFORM_LIVE_TEST,
    "Run separately against the deployed site",
  );
  const site =
    process.env.DESKFORM_IMAGE_URL || "https://deskform-two.vercel.app";
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  const responses = new Map<string, { status: number; type: string }>();
  const failures: string[] = [];
  page.on("response", (response) => {
    const url = response.url();
    if (url.includes("/products/"))
      responses.set(new URL(url).pathname, {
        status: response.status(),
        type: response.headers()["content-type"] || "",
      });
  });
  page.on("requestfailed", (request) => {
    if (request.url().includes("/products/"))
      failures.push(`${request.url()}: ${request.failure()?.errorText}`);
  });
  await context.route("**/products/**", (route) =>
    route.continue({
      headers: {
        ...route.request().headers(),
        "cache-control": "no-cache",
        pragma: "no-cache",
      },
    }),
  );
  await page.goto(site, { waitUntil: "domcontentloaded" });
  const images = page.locator(".product img");
  await expect(images).toHaveCount(12);
  await images.evaluateAll((elements) =>
    elements.forEach((element) => {
      (element as HTMLImageElement).loading = "eager";
    }),
  );
  try {
    await expect
      .poll(
        async () =>
          images.evaluateAll(
            (elements) =>
              elements.filter(
                (element) =>
                  (element as HTMLImageElement).complete &&
                  (element as HTMLImageElement).naturalWidth > 0,
              ).length,
          ),
        { timeout: 60000 },
      )
      .toBe(12);
  } catch (error) {
    console.log(
      JSON.stringify(
        {
          responses: Object.fromEntries(responses),
          failures,
          remaining: await images.count(),
          fallback: await page.locator(".image-fallback").allTextContents(),
        },
        null,
        2,
      ),
    );
    throw error;
  }
  const details = await images.evaluateAll((elements) =>
    elements.map((element) => ({
      src: (element as HTMLImageElement).currentSrc,
      width: (element as HTMLImageElement).naturalWidth,
    })),
  );
  console.log(
    JSON.stringify(
      { details, responses: Object.fromEntries(responses), failures },
      null,
      2,
    ),
  );
  expect(failures).toEqual([]);
  expect(responses.size).toBe(12);
  for (const response of responses.values()) {
    expect(response.status).toBe(200);
    expect(response.type).toMatch(/^image\//);
  }
  expect(
    details.every(
      (image) =>
        new URL(image.src).origin === new URL(site).origin && image.width > 0,
    ),
  ).toBe(true);
  await context.close();
});
