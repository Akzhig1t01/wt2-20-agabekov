const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateAttendance } = require("../lib/calculator");

function closeTo(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 0.000001, `${actual} is not close to ${expected}`);
}

test("calculates a typical attendance result with excused absences", () => {
  const result = calculateAttendance({
    totalSessions: 20,
    attendedSessions: 16,
    excusedAbsences: 2
  });

  closeTo(result.attendancePercentage, (16 / 18) * 100);
  assert.equal(result.status, "eligible");
  assert.equal(result.moreSessionsCanMiss, 4);
});

test("calculates a typical result at exactly 75 percent", () => {
  const result = calculateAttendance({
    totalSessions: 40,
    attendedSessions: 30,
    excusedAbsences: 0
  });

  assert.equal(result.attendancePercentage, 75);
  assert.equal(result.status, "eligible");
  assert.equal(result.moreSessionsCanMiss, 2);
});

test("exactly 75 percent is eligible", () => {
  const result = calculateAttendance({
    totalSessions: 4,
    attendedSessions: 3,
    excusedAbsences: 0
  });

  assert.equal(result.attendancePercentage, 75);
  assert.equal(result.status, "eligible");
});

test("exactly 70 percent is at risk, not not-eligible", () => {
  const result = calculateAttendance({
    totalSessions: 10,
    attendedSessions: 7,
    excusedAbsences: 0
  });

  assert.equal(result.attendancePercentage, 70);
  assert.equal(result.status, "at risk");
  assert.equal(result.moreSessionsCanMiss, 0);
});

test("attendance below 70 percent is not eligible", () => {
  const result = calculateAttendance({
    totalSessions: 10,
    attendedSessions: 6,
    excusedAbsences: 0
  });

  assert.equal(result.attendancePercentage, 60);
  assert.equal(result.status, "not eligible");
  assert.equal(result.moreSessionsCanMiss, 0);
});

test("attendance between 70 and 75 percent is at risk", () => {
  const result = calculateAttendance({
    totalSessions: 20,
    attendedSessions: 14,
    excusedAbsences: 1
  });

  closeTo(result.attendancePercentage, (14 / 19) * 100);
  assert.equal(result.status, "at risk");
});

test("counts only sessions that are not excused", () => {
  const result = calculateAttendance({
    totalSessions: 10,
    attendedSessions: 7,
    excusedAbsences: 2
  });

  assert.equal(result.attendancePercentage, 87.5);
  assert.equal(result.status, "eligible");
  assert.equal(result.moreSessionsCanMiss, 2);
});

test("returns zero additional misses when attendance is already below the threshold", () => {
  const result = calculateAttendance({
    totalSessions: 100,
    attendedSessions: 65,
    excusedAbsences: 0
  });

  assert.equal(result.moreSessionsCanMiss, 0);
});