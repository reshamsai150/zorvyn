const crypto = require("node:crypto");

function createId(prefix) {
  return `${prefix}_${crypto.randomUUID()}`;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";

    req.on("data", (chunk) => {
      raw += chunk;

      if (raw.length > 1_000_000) {
        reject(createHttpError(413, "Payload too large."));
        req.destroy();
      }
    });

    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(createHttpError(400, "Request body must be valid JSON."));
      }
    });

    req.on("error", () => {
      reject(createHttpError(400, "Unable to read request body."));
    });
  });
}

function sendJson(res, statusCode, payload) {
  const responseBody = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(responseBody),
  });
  res.end(responseBody);
}

function notFound(res) {
  sendJson(res, 404, {
    error: {
      message: "Route not found.",
    },
  });
}

function parseUrl(req) {
  return new URL(req.url, `http://${req.headers.host || "localhost"}`);
}

function parseDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

function createHttpError(statusCode, message, details) {
  return {
    statusCode,
    message,
    details,
  };
}

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function sortByDateDescending(items, key) {
  return [...items].sort((left, right) => {
    return new Date(right[key]).getTime() - new Date(left[key]).getTime();
  });
}

module.exports = {
  createHttpError,
  createId,
  normalizeText,
  notFound,
  parseDate,
  parseUrl,
  readJsonBody,
  sendJson,
  sortByDateDescending,
};
