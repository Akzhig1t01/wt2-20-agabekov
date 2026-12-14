const test = require("node:test");
const assert = require("node:assert/strict");
const { validateAttendance } = require("../lib/validate");

test("accepts valid attendance values", () => {
  const result = validateAttendance({
    totalSessions: "20",
    attendedSessions: "16",
    excusedAbsences: "2"
  });

  assert.equal(result.ok, true);
  assert.deepEqual(result.values, {
    totalSessions: 20,
    attendedSessions: 16,
    excusedAbsences: 2
  });
});

test("returns all missing field errors", () => {
  const result = validateAttendance({
    totalSessions: "",
    attendedSessions: "",
    excusedAbsences: ""
  });

  assert.equal(result.ok, false);
  assert.equal(Object.keys(result.errors).length, 3);
});

test("rejects attended sessions greater than total sessions", () => {
  const result = validateAttendance({
    totalSessions: "10",
    attendedSessions: "11",
    excusedAbsences: "0"
  });

  assert.equal(result.ok, false);
  assert.ok(result.errors.attendedSessions);
});

test("rejects overlapping attended sessions and excused absences", () => {
  const result = validateAttendance({
    totalSessions: "10",
    attendedSessions: "7",
    excusedAbsences: "4"
  });

  assert.equal(result.ok, false);
  assert.ok(result.errors.excusedAbsences);
});

test("rejects a calculation with no countable sessions", () => {
  const result = validateAttendance({
    totalSessions: "10",
    attendedSessions: "0",
    excusedAbsences: "10"
  });

  assert.equal(result.ok, false);
  assert.ok(result.errors.excusedAbsences);
});