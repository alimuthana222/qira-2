// Prepares the prerendered client output for GitHub Pages:
// - 404.html duplicates the home shell so unknown deep links still boot the
//   router (known routes are prerendered to their own index.html files).
// - .nojekyll stops Pages from running Jekyll over the artifact.
import { copyFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const clientDir = join(process.cwd(), "dist", "client");

await copyFile(join(clientDir, "index.html"), join(clientDir, "404.html"));
await writeFile(join(clientDir, ".nojekyll"), "");

console.log("GitHub Pages artifact prepared in dist/client");
