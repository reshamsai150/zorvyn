const { createId, createHttpError, sortByDateDescending } = require("../utils");
const { readState, withState } = require("../store");

function toStartOfDay(value) {
  const date = new Date(value);
  date.setUTCHours(0, 0, 0, 0);
  return date.getTime();
}

function toEndOfDay(value) {
  const date = new Date(value);
  date.setUTCHours(23, 59, 59, 999);
  return date.getTime();
}

function listRecords(filters = {}) {
  const { category, from, to, type, limit, page } = filters;
  let records = readState().records;

  if (type) {
    records = records.filter((record) => record.type === type);
  }

  if (category) {
    const normalized = category.trim().toLowerCase();
    records = records.filter(
      (record) =>
        record.category.toLowerCase().includes(normalized) ||
        (record.notes || "").toLowerCase().includes(normalized),
    );
  }

  if (from) {
    const fromTime = toStartOfDay(from);
    records = records.filter(
      (record) => new Date(record.date).getTime() >= fromTime,
    );
  }

  if (to) {
    const toTime = toEndOfDay(to);
    records = records.filter(
      (record) => new Date(record.date).getTime() <= toTime,
    );
  }

  const ordered = sortByDateDescending(records, "date");
  const resolvedPage = Math.max(Number(page) || 1, 1);
  const resolvedLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const startIndex = (resolvedPage - 1) * resolvedLimit;

  return {
    items: ordered.slice(startIndex, startIndex + resolvedLimit),
    pagination: {
      page: resolvedPage,
      limit: resolvedLimit,
      total: ordered.length,
      totalPages: Math.max(Math.ceil(ordered.length / resolvedLimit), 1),
    },
  };
}

function getRecordById(recordId) {
  return readState().records.find((record) => record.id === recordId);
}

function createRecord(data, actor) {
  const record = {
    id: createId("rec"),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: actor.id,
    ...data,
  };

  withState((state) => ({
    ...state,
    records: [...state.records, record],
  }));

  return record;
}

function updateRecord(recordId, patch) {
  const existingRecord = getRecordById(recordId);

  if (!existingRecord) {
    throw createHttpError(404, "Record not found.");
  }

  const updatedRecord = {
    ...existingRecord,
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  withState((state) => ({
    ...state,
    records: state.records.map((record) =>
      record.id === recordId ? updatedRecord : record,
    ),
  }));

  return updatedRecord;
}

function deleteRecord(recordId) {
  const existingRecord = getRecordById(recordId);

  if (!existingRecord) {
    throw createHttpError(404, "Record not found.");
  }

  withState((state) => ({
    ...state,
    records: state.records.filter((record) => record.id !== recordId),
  }));
}

module.exports = {
  createRecord,
  deleteRecord,
  getRecordById,
  listRecords,
  updateRecord,
};
