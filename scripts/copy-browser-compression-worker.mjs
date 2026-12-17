import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDirectory, "..");
const source = resolve(
  projectRoot,
  "node_modules/browser-image-compression/dist/browser-image-compression.js",
);
const output = resolve(projectRoot, "public/workers/browser-image-compression.js");

await mkdir(dirname(output), { recursive: true });
await copyFile(source, output);
console.log("Self-hosted image compression worker library copied to public/workers.");
