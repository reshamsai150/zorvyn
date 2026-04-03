const { createId, createHttpError } = require("../utils");
const { readState, withState } = require("../store");

function listUsers() {
  return readState().users;
}

function getUserById(userId) {
  return readState().users.find((user) => user.id === userId);
}

function ensureUniqueEmail(email, existingUserId) {
  const state = readState();
  const duplicate = state.users.find(
    (user) => user.email === email && user.id !== existingUserId,
  );

  if (duplicate) {
    throw createHttpError(409, "A user with this email already exists.");
  }
}

function createUser(data) {
  ensureUniqueEmail(data.email);

  const user = {
    id: createId("usr"),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...data,
  };

  withState((state) => ({
    ...state,
    users: [...state.users, user],
  }));

  return user;
}

function updateUser(userId, patch) {
  const existingUser = getUserById(userId);

  if (!existingUser) {
    throw createHttpError(404, "User not found.");
  }

  if (patch.email) {
    ensureUniqueEmail(patch.email, userId);
  }

  const updatedUser = {
    ...existingUser,
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  withState((state) => ({
    ...state,
    users: state.users.map((user) => (user.id === userId ? updatedUser : user)),
  }));

  return updatedUser;
}

module.exports = {
  createUser,
  getUserById,
  listUsers,
  updateUser,
};
