import { spawnSync } from "bun";

const checks = [
  ["python3", "tools/publish.py", "--check"],
  [process.execPath, "test", "./prompt-safety/test.mjs", "./projects/services.test.mjs", "./projects/atlas-trails.test.mjs", "./security-defense/test"],
  ["go", "test", "tools/sitemap.go", "tools/sitemap_test.go"],
  ["go", "run", "tools/sitemap.go"],
];

for (const cmd of checks) {
  console.log("Running", cmd.slice(1).join(" "));
  const result = spawnSync({ cmd, cwd: import.meta.dir + "/..", stdout: "inherit", stderr: "inherit" });
  if (!result.success) process.exit(result.exitCode || 1);
}
