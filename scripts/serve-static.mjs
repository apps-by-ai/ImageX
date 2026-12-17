import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(projectDirectory, "out");
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || "0.0.0.0";
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".xml": "application/xml; charset=utf-8",
};

try {
  statSync(outputDirectory);
} catch {
  console.error("The exported app was not found. Run `npm run build` before `npm run start`.");
  process.exit(1);
}

const server = createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end("Method not allowed");
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }

  const relativePath = pathname.replace(/^[/\\]+/, "");
  let filePath = pathname.endsWith("/")
    ? path.resolve(outputDirectory, relativePath, "index.html")
    : path.resolve(outputDirectory, relativePath || "index.html");
  if (!pathname.endsWith("/") && !path.extname(filePath)) filePath += ".html";

  const relativeFilePath = path.relative(outputDirectory, filePath);
  if (relativeFilePath.startsWith("..") || path.isAbsolute(relativeFilePath)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  const fileStream = createReadStream(filePath);
  fileStream.on("error", () => {
    if (!response.headersSent) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    } else {
      response.destroy();
    }
  });
  fileStream.on("open", () => {
    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
    });
    if (request.method === "HEAD") response.end();
    else fileStream.pipe(response);
  });
});

server.listen(port, host, () => {
  console.log(`ImageX static build is available at http://localhost:${port}`);
});
