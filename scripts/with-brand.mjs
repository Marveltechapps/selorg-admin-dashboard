// Usage: node scripts/with-brand.mjs <brand> <command> [...args]
// Sets BRAND for the child process so the same npm script works in PowerShell, cmd and bash.
import { spawn } from "node:child_process";

const [brand, command, ...args] = process.argv.slice(2);
if (!brand || !command) {
  console.error("Usage: node scripts/with-brand.mjs <brand> <command> [...args]");
  process.exit(1);
}

const child = spawn(command, args, {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, BRAND: brand },
});
child.on("exit", (code, signal) => process.exit(signal ? 1 : (code ?? 1)));
