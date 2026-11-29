import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const tsc = fileURLToPath(new URL("../node_modules/typescript/bin/tsc", import.meta.url));

rmSync(new URL("dist", root), { recursive: true, force: true });

for (const project of ["tsconfig.esm.json", "tsconfig.cjs.json"]) {
  const result = spawnSync(process.execPath, [tsc, "-p", project], {
    cwd: fileURLToPath(root),
    stdio: "inherit",
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

// The CommonJS build needs its own module type because the package root is ESM.
writeFileSync(
  new URL("dist/cjs/package.json", root),
  `${JSON.stringify({ type: "commonjs" }, null, 2)}\n`,
);

console.log("Built dist/esm, dist/cjs and dist/types");
