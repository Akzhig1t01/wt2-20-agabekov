function calculateAttendance({ totalSessions, attendedSessions, excusedAbsences }) {
  const countableSessions = totalSessions - excusedAbsences;
  const attendancePercentage = (attendedSessions / countableSessions) * 100;

  let status;
  if (attendancePercentage >= 75) {
    status = "eligible";
  } else if (attendancePercentage >= 70) {
    status = "at risk";
  } else {
    status = "not eligible";
  }

  const remainingNumerator =
    BigInt(attendedSessions) * 10n - BigInt(countableSessions) * 7n;
  const moreSessionsCanMiss = remainingNumerator > 0n
    ? Number(remainingNumerator / 7n)
    : 0;

  return {
    attendancePercentage,
    status,
    moreSessionsCanMiss
  };
}

module.exports = { calculateAttendance };