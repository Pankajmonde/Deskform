import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

// Capture actual browser frames at five frames per second; no payment or network service is used.
await mkdir("walkthrough", { recursive: true });
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "--host",
    "127.0.0.1",
    "--port",
    "4175",
    "--strictPort",
  ],
  { stdio: "ignore" },
);
let browser, encoder, timer;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch("http://127.0.0.1:4175/")).ok) {
        ready = true;
        break;
      }
    } catch {
      /* wait for Vite */
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  if (!ready) throw new Error("Vite did not start.");
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
  });
  await page.goto("http://127.0.0.1:4175/");
  encoder = spawn(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "image2pipe",
      "-vcodec",
      "mjpeg",
      "-r",
      "5",
      "-i",
      "pipe:0",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "walkthrough/deskform-demo.mp4",
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  let busy = false;
  timer = setInterval(async () => {
    if (busy || !encoder?.stdin.writable) return;
    busy = true;
    try {
      encoder.stdin.write(await page.screenshot({ type: "jpeg", quality: 75 }));
    } catch {
      /* page may be closing */
    }
    busy = false;
  }, 200);
  const pause = () => page.waitForTimeout(5000);
  await pause();
  await page.getByRole("button", { name: "Accessories", exact: true }).click();
  await pause();
  await page
    .getByRole("button", { name: "Choose variant for Arc Wireless Mouse" })
    .click();
  await pause();
  await page.getByRole("button", { name: /Add to bag/ }).click();
  await pause();
  await page.getByRole("link", { name: /Shopping bag, 1 items/ }).click();
  await pause();
  await page
    .getByRole("button", { name: "Increase Arc Wireless Mouse quantity" })
    .click();
  await pause();
  await page.getByRole("link", { name: "View offers" }).click();
  await pause();
  await page.getByLabel("Coupon code").fill("FOCUS15");
  await pause();
  await page.getByRole("button", { name: "Apply code" }).click();
  await pause();
  await page.getByRole("link", { name: /Continue to checkout/ }).click();
  await pause();
  await page.getByLabel("UPI", { exact: true }).check();
  await pause();
  await page.getByLabel("UPI ID").fill("demo@upi");
  await pause();
  await page.getByRole("button", { name: /^Pay / }).click();
  await page.getByText("ORDER CONFIRMED").waitFor();
  await pause();
  await page.getByRole("link", { name: "Continue shopping" }).click();
  await pause();
  clearInterval(timer);
  timer = undefined;
  await new Promise((resolve) => setTimeout(resolve, 500));
  encoder.stdin.end();
  const code = await new Promise((resolve, reject) => {
    encoder.on("error", reject);
    encoder.on("exit", resolve);
  });
  if (code !== 0) throw new Error(`Video encoding failed: ${code}`);
  encoder = undefined;
  console.log("Saved walkthrough/deskform-demo.mp4");
} finally {
  if (timer) clearInterval(timer);
  if (encoder) encoder.stdin.end();
  if (browser) await browser.close();
  server.kill();
}
