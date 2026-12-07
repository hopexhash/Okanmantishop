// Production start: runs `next start` and turns Railway's stop signal (SIGTERM on every new deploy)
// into a clean exit (code 0), so a normal deploy isn't reported as a crash.
const { spawn } = require("node:child_process");

const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", ...process.argv.slice(2)], { stdio: "inherit" });
let stopping = false;
for (const sig of ["SIGTERM", "SIGINT"]) {
  process.on(sig, () => {
    stopping = true;
    child.kill(sig);
  });
}
child.on("exit", (code) => process.exit(stopping ? 0 : (code ?? 1)));
