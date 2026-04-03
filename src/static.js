const fs = require("node:fs");
const path = require("node:path");
const { sendJson } = require("./utils");

const PUBLIC_DIR = path.join(__dirname, "..", "public");

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml; charset=utf-8",
};

function resolvePublicPath(pathname) {
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const normalizedPath = path.normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");
  return path.join(PUBLIC_DIR, normalizedPath);
}

function serveStaticFile(req, res, pathname) {
  if (req.method !== "GET") {
    return false;
  }

  const filePath = resolvePublicPath(pathname);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, {
      error: {
        message: "Forbidden.",
      },
    });
    return true;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return false;
  }

  const extension = path.extname(filePath).toLowerCase();
  const contentType = CONTENT_TYPES[extension] || "application/octet-stream";
  const body = fs.readFileSync(filePath);

  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": body.length,
    "Cache-Control": "no-cache",
  });
  res.end(body);
  return true;
}

module.exports = {
  serveStaticFile,
};
