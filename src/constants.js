const ROLES = {
  VIEWER: "viewer",
  ANALYST: "analyst",
  ADMIN: "admin",
};

const USER_STATUSES = {
  ACTIVE: "active",
  INACTIVE: "inactive",
};

const RECORD_TYPES = {
  INCOME: "income",
  EXPENSE: "expense",
};

const PERMISSIONS = {
  users: {
    create: [ROLES.ADMIN],
    read: [ROLES.ADMIN],
    update: [ROLES.ADMIN],
  },
  records: {
    create: [ROLES.ADMIN],
    read: [ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN],
    update: [ROLES.ADMIN],
    delete: [ROLES.ADMIN],
  },
  summaries: {
    read: [ROLES.ANALYST, ROLES.ADMIN],
  },
};

module.exports = {
  PERMISSIONS,
  RECORD_TYPES,
  ROLES,
  USER_STATUSES,
};
