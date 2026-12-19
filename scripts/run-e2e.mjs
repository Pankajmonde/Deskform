import { spawn } from "node:child_process";

// Manage Vite directly: Playwright's Windows shell wrapper can hang on shutdown.
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "--host",
    "127.0.0.1",
    "--port",
    "4174",
    "--strictPort",
  ],
  { stdio: "ignore" },
);
let ready = false;
try {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch("http://127.0.0.1:4174/")).ok) {
        ready = true;
        break;
      }
    } catch {
      /* waiting for Vite */
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  if (!ready) throw new Error("Vite did not become ready on port 4174.");
  const test = spawn(
    process.execPath,
    ["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)],
    {
      stdio: "inherit",
      env: { ...process.env, DESKFORM_EXTERNAL_SERVER: "1" },
    },
  );
  const code = await new Promise((resolve, reject) => {
    test.on("error", reject);
    test.on("exit", resolve);
  });
  process.exitCode = typeof code === "number" ? code : 1;
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  server.kill();
}
