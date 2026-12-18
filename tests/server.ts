import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import type { FullConfig } from "@playwright/test";

// Own the Node process directly so Windows teardown does not leave a shell child.
export default async function setup(config: FullConfig) {
  const url = new URL(config.projects[0].use.baseURL ?? "");
  const server = spawn(process.execPath, [
    "node_modules/next/dist/bin/next", "start", "-H", url.hostname, "-p", url.port,
  ], { windowsHide: true, stdio: "inherit" });
  const stop = () => { server.kill(); };
  try {
    for (let i = 0; i < 100; i++) {
      if (server.exitCode !== null) throw Error("Next.js stopped during setup");
      const response = await fetch(url, {signal: AbortSignal.timeout(1500)}).catch(() => undefined);
      if (response?.ok) {
        await response.body?.cancel();
        return stop;
      }
      await wait(150);
    }
    throw Error("Run npm run build before browser tests");
  } catch (error) {
    stop();
    throw error;
  }
}
