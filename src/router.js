const { authorize, getActor } = require("./auth");
const { buildSummary } = require("./services/dashboard");
const { serveStaticFile } = require("./static");
const {
  createRecord,
  deleteRecord,
  getRecordById,
  listRecords,
  updateRecord,
} = require("./services/records");
const { createUser, listUsers, updateUser } = require("./services/users");
const { validateRecordPayload, validateUserPayload } = require("./validation");
const {
  createHttpError,
  notFound,
  parseUrl,
  readJsonBody,
  sendJson,
} = require("./utils");

async function handleRequest(req, res) {
  const url = parseUrl(req);
  const pathname = url.pathname;

  try {
    if (serveStaticFile(req, res, pathname)) {
      return;
    }

    if (req.method === "GET" && pathname === "/health") {
      sendJson(res, 200, {
        status: "ok",
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (req.method === "GET" && pathname === "/me") {
      const actor = getActor(req);
      sendJson(res, 200, { data: actor });
      return;
    }

    if (pathname === "/users" && req.method === "GET") {
      const actor = getActor(req);
      authorize("users", "read", actor);
      sendJson(res, 200, { data: listUsers() });
      return;
    }

    if (pathname === "/users" && req.method === "POST") {
      const actor = getActor(req);
      authorize("users", "create", actor);

      const payload = await readJsonBody(req);
      const { errors, data } = validateUserPayload(payload);

      if (errors.length > 0) {
        throw createHttpError(400, "Invalid user payload.", errors);
      }

      const user = createUser(data);
      sendJson(res, 201, { data: user });
      return;
    }

    if (pathname.startsWith("/users/") && req.method === "PATCH") {
      const actor = getActor(req);
      authorize("users", "update", actor);

      const userId = pathname.split("/")[2];
      const payload = await readJsonBody(req);
      const { errors, data } = validateUserPayload(payload, { partial: true });

      if (errors.length > 0) {
        throw createHttpError(400, "Invalid user payload.", errors);
      }

      const user = updateUser(userId, data);
      sendJson(res, 200, { data: user });
      return;
    }

    if (pathname === "/records" && req.method === "GET") {
      const actor = getActor(req);
      authorize("records", "read", actor);

      const result = listRecords({
        type: url.searchParams.get("type"),
        category: url.searchParams.get("category"),
        from: url.searchParams.get("from"),
        to: url.searchParams.get("to"),
        limit: url.searchParams.get("limit"),
        page: url.searchParams.get("page"),
      });

      sendJson(res, 200, { data: result.items, pagination: result.pagination });
      return;
    }

    if (pathname === "/records" && req.method === "POST") {
      const actor = getActor(req);
      authorize("records", "create", actor);

      const payload = await readJsonBody(req);
      const { errors, data } = validateRecordPayload(payload);

      if (errors.length > 0) {
        throw createHttpError(400, "Invalid record payload.", errors);
      }

      const record = createRecord(data, actor);
      sendJson(res, 201, { data: record });
      return;
    }

    if (pathname.startsWith("/records/") && req.method === "GET") {
      const actor = getActor(req);
      authorize("records", "read", actor);

      const recordId = pathname.split("/")[2];
      const record = getRecordById(recordId);

      if (!record) {
        throw createHttpError(404, "Record not found.");
      }

      sendJson(res, 200, { data: record });
      return;
    }

    if (pathname.startsWith("/records/") && req.method === "PATCH") {
      const actor = getActor(req);
      authorize("records", "update", actor);

      const recordId = pathname.split("/")[2];
      const payload = await readJsonBody(req);
      const { errors, data } = validateRecordPayload(payload, { partial: true });

      if (errors.length > 0) {
        throw createHttpError(400, "Invalid record payload.", errors);
      }

      const record = updateRecord(recordId, data);
      sendJson(res, 200, { data: record });
      return;
    }

    if (pathname.startsWith("/records/") && req.method === "DELETE") {
      const actor = getActor(req);
      authorize("records", "delete", actor);

      const recordId = pathname.split("/")[2];
      deleteRecord(recordId);
      sendJson(res, 200, { data: { id: recordId, deleted: true } });
      return;
    }

    if (pathname === "/dashboard/summary" && req.method === "GET") {
      const actor = getActor(req);
      authorize("summaries", "read", actor);
      sendJson(res, 200, { data: buildSummary() });
      return;
    }

    notFound(res);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    sendJson(res, statusCode, {
      error: {
        message: error.message || "Internal server error.",
        details: error.details || undefined,
      },
    });
  }
}

module.exports = {
  handleRequest,
};
