// Production preview binds only to loopback. Hosted servers require credentials.
import { spawn } from "node:child_process";
const child = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    process.env.PORT ?? "3000",
  ],
  { stdio: "inherit", env: { ...process.env, ALBA_LOCAL_ONLY: "1" } },
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code ?? 0));
