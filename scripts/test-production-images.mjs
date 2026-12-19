import { spawn } from "node:child_process";

const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "4176",
    "--strictPort",
  ],
  { stdio: "ignore" },
);
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch("http://127.0.0.1:4176/")).ok) {
        ready = true;
        break;
      }
    } catch {
      /* waiting for preview */
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  if (!ready) throw new Error("Production preview did not start.");
  const child = spawn(
    process.execPath,
    [
      "node_modules/@playwright/test/cli.js",
      "test",
      "tests/e2e/deployed-images.spec.ts",
      "--reporter=line",
      "--timeout=120000",
    ],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        DESKFORM_EXTERNAL_SERVER: "1",
        DESKFORM_LIVE_TEST: "1",
        DESKFORM_IMAGE_URL: "http://127.0.0.1:4176",
      },
    },
  );
  const code = await new Promise((resolve, reject) => {
    child.on("error", reject);
    child.on("exit", resolve);
  });
  process.exitCode = typeof code === "number" ? code : 1;
} finally {
  server.kill();
}
