const fs = require("node:fs");
const { RECORD_TYPES, ROLES, USER_STATUSES } = require("./constants");
const { DB_PATH, defaultState, ensureDataFile, writeState } = require("./store");

function createUser(id, name, email, role, status = USER_STATUSES.ACTIVE) {
  return {
    id,
    name,
    email,
    role,
    status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function createRecord(id, amount, type, category, date, notes, createdBy) {
  return {
    id,
    amount,
    type,
    category,
    date: new Date(date).toISOString(),
    notes,
    createdBy,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function buildSeedState() {
  const adminId = "usr_admin_demo";
  const analystId = "usr_analyst_demo";
  const viewerId = "usr_viewer_demo";

  return {
    users: [
      createUser(adminId, "Ava Admin", "admin@example.com", ROLES.ADMIN),
      createUser(analystId, "Noah Analyst", "analyst@example.com", ROLES.ANALYST),
      createUser(viewerId, "Vera Viewer", "viewer@example.com", ROLES.VIEWER),
      createUser(
        "usr_inactive_demo",
        "Ian Inactive",
        "inactive@example.com",
        ROLES.VIEWER,
        USER_STATUSES.INACTIVE,
      ),
    ],
    records: [
      createRecord(
        "rec_001",
        5600,
        RECORD_TYPES.INCOME,
        "Salary",
        "2026-01-03",
        "Monthly salary credit",
        adminId,
      ),
      createRecord(
        "rec_002",
        1200,
        RECORD_TYPES.EXPENSE,
        "Rent",
        "2026-01-05",
        "Apartment rent",
        adminId,
      ),
      createRecord(
        "rec_003",
        320,
        RECORD_TYPES.EXPENSE,
        "Groceries",
        "2026-01-08",
        "Weekly grocery purchase",
        adminId,
      ),
      createRecord(
        "rec_004",
        720,
        RECORD_TYPES.INCOME,
        "Freelance",
        "2026-02-10",
        "Consulting invoice",
        adminId,
      ),
      createRecord(
        "rec_005",
        260,
        RECORD_TYPES.EXPENSE,
        "Utilities",
        "2026-02-11",
        "Electricity and internet",
        adminId,
      ),
      createRecord(
        "rec_006",
        6100,
        RECORD_TYPES.INCOME,
        "Salary",
        "2026-03-03",
        "Monthly salary credit",
        adminId,
      ),
      createRecord(
        "rec_007",
        870,
        RECORD_TYPES.EXPENSE,
        "Travel",
        "2026-03-07",
        "Client meeting trip",
        adminId,
      ),
      createRecord(
        "rec_008",
        430,
        RECORD_TYPES.EXPENSE,
        "Groceries",
        "2026-03-09",
        "Supermarket run",
        adminId,
      ),
    ],
  };
}

function main() {
  ensureDataFile();

  if (process.argv.includes("--reset")) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultState, null, 2));
    console.log("Database reset complete.");
    return;
  }

  writeState(buildSeedState());
  console.log("Seed data written to data/db.json");
}

main();
