const { RECORD_TYPES, ROLES, USER_STATUSES } = require("./constants");
const { normalizeText, parseDate } = require("./utils");

function validateUserPayload(payload, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || payload.name !== undefined) {
    const name = normalizeText(payload.name);
    if (!name) {
      errors.push("name is required.");
    } else {
      data.name = name;
    }
  }

  if (!partial || payload.email !== undefined) {
    const email = normalizeText(payload.email).toLowerCase();
    if (!email) {
      errors.push("email is required.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push("email must be valid.");
    } else {
      data.email = email;
    }
  }

  if (!partial || payload.role !== undefined) {
    if (!Object.values(ROLES).includes(payload.role)) {
      errors.push(`role must be one of: ${Object.values(ROLES).join(", ")}.`);
    } else {
      data.role = payload.role;
    }
  }

  if (!partial || payload.status !== undefined) {
    const status = payload.status || USER_STATUSES.ACTIVE;
    if (!Object.values(USER_STATUSES).includes(status)) {
      errors.push(
        `status must be one of: ${Object.values(USER_STATUSES).join(", ")}.`,
      );
    } else {
      data.status = status;
    }
  }

  return { errors, data };
}

function validateRecordPayload(payload, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || payload.amount !== undefined) {
    const amount = Number(payload.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      errors.push("amount must be a positive number.");
    } else {
      data.amount = Number(amount.toFixed(2));
    }
  }

  if (!partial || payload.type !== undefined) {
    if (!Object.values(RECORD_TYPES).includes(payload.type)) {
      errors.push(
        `type must be one of: ${Object.values(RECORD_TYPES).join(", ")}.`,
      );
    } else {
      data.type = payload.type;
    }
  }

  if (!partial || payload.category !== undefined) {
    const category = normalizeText(payload.category);
    if (!category) {
      errors.push("category is required.");
    } else {
      data.category = category;
    }
  }

  if (!partial || payload.date !== undefined) {
    const date = parseDate(payload.date);
    if (!date) {
      errors.push("date must be a valid ISO date.");
    } else {
      data.date = date.toISOString();
    }
  }

  if (!partial || payload.notes !== undefined) {
    const notes = normalizeText(payload.notes);
    data.notes = notes;
  }

  return { errors, data };
}

module.exports = {
  validateRecordPayload,
  validateUserPayload,
};
