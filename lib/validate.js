function parseWholeNumber(rawValue, field, label, errors) {
  if (rawValue === null || rawValue === undefined || String(rawValue).trim() === "") {
    errors[field] = `${label} is required`;
    return null;
  }

  const text = String(rawValue).trim();
  if (!/^\d+$/.test(text)) {
    errors[field] = `${label} must be a whole number 0 or greater`;
    return null;
  }

  const value = Number(text);
  if (!Number.isSafeInteger(value)) {
    errors[field] = `${label} is too large`;
    return null;
  }

  return value;
}

function validateAttendance(input) {
  const errors = {};

  const totalSessions = parseWholeNumber(
    input.totalSessions,
    "totalSessions",
    "Total sessions",
    errors
  );
  const attendedSessions = parseWholeNumber(
    input.attendedSessions,
    "attendedSessions",
    "Attended sessions",
    errors
  );
  const excusedAbsences = parseWholeNumber(
    input.excusedAbsences,
    "excusedAbsences",
    "Excused absences",
    errors
  );

  if (totalSessions !== null && totalSessions < 1) {
    errors.totalSessions = "Total sessions must be at least 1";
  }

  if (
    totalSessions !== null &&
    attendedSessions !== null &&
    attendedSessions > totalSessions
  ) {
    errors.attendedSessions = "Attended sessions cannot exceed total sessions";
  }

  if (
    totalSessions !== null &&
    attendedSessions !== null &&
    excusedAbsences !== null
  ) {
    if (attendedSessions + excusedAbsences > totalSessions) {
      errors.excusedAbsences =
        "Attended sessions and excused absences cannot exceed total sessions";
    }

    if (totalSessions - excusedAbsences < 1) {
      errors.excusedAbsences =
        "At least one session must remain in the attendance calculation";
    }
  }

  const values = {
    totalSessions,
    attendedSessions,
    excusedAbsences
  };

  return {
    ok: Object.keys(errors).length === 0,
    values,
    errors
  };
}

module.exports = { validateAttendance };