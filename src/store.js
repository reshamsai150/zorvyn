const fs = require("node:fs");
const path = require("node:path");

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const defaultState = {
  users: [],
  records: [],
};

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultState, null, 2));
  }
}

function readState() {
  ensureDataFile();
  const file = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(file);
}

function writeState(state) {
  ensureDataFile();
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2));
}

function withState(updater) {
  const state = readState();
  const nextState = updater(state);
  writeState(nextState);
  return nextState;
}

module.exports = {
  DB_PATH,
  defaultState,
  ensureDataFile,
  readState,
  withState,
  writeState,
};
