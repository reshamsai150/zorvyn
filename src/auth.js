const { PERMISSIONS, USER_STATUSES } = require("./constants");
const { readState } = require("./store");
const { createHttpError } = require("./utils");

function getActor(req) {
  const userId = req.headers["x-user-id"];

  if (!userId) {
    throw createHttpError(
      401,
      "Missing x-user-id header. Provide a seeded user id to act as that user.",
    );
  }

  const state = readState();
  const user = state.users.find((entry) => entry.id === userId);

  if (!user) {
    throw createHttpError(401, "Unknown user.");
  }

  if (user.status !== USER_STATUSES.ACTIVE) {
    throw createHttpError(403, "Inactive users cannot access the API.");
  }

  return user;
}

function authorize(resource, action, user) {
  const allowedRoles = PERMISSIONS[resource] && PERMISSIONS[resource][action];

  if (!allowedRoles) {
    throw createHttpError(500, "Permission configuration is missing.");
  }

  if (!allowedRoles.includes(user.role)) {
    throw createHttpError(
      403,
      `Role '${user.role}' is not allowed to ${action} ${resource}.`,
    );
  }
}

module.exports = {
  authorize,
  getActor,
};
