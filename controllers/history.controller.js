const { getHistory, clearHistory } = require('../lib/storage');

function statusLabel(status) {
  if (status === 'eligible') return 'Eligible';
  if (status === 'at risk') return 'At risk';
  return 'Not eligible';
}

function statusClass(status) {
  if (status === 'eligible') return 'status-eligible';
  if (status === 'at risk') return 'status-at-risk';
  return 'status-not-eligible';
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

async function show(req, res) {
  const history = await getHistory(10);
  return res.render('history', {
    title: 'History',
    history,
    statusLabel,
    statusClass,
    formatDate
  });
}

async function apiList(req, res) {
  const rawLimit = req.query.limit;
  let limit = 20;

  if (rawLimit !== undefined) {
    if (!/^\d+$/.test(String(rawLimit).trim())) {
      return res.status(400).json({
        error: 'ValidationError',
        details: { limit: 'Limit must be an integer from 1 to 100' }
      });
    }
    limit = Number(rawLimit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        error: 'ValidationError',
        details: { limit: 'Limit must be an integer from 1 to 100' }
      });
    }
  }

  return res.json(await getHistory(limit));
}

async function clear(req, res) {
  await clearHistory();
  return res.status(204).end();
}

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

async function csv(req, res) {
  const history = await getHistory(100);
  const rows = [[
    'id', 'totalSessions', 'attendedSessions', 'excusedAbsences',
    'attendancePercentage', 'status', 'moreSessionsCanMiss', 'createdAt'
  ]];

  for (const record of history) {
    rows.push([
      record.id,
      record.input.totalSessions,
      record.input.attendedSessions,
      record.input.excusedAbsences,
      record.result.attendancePercentage,
      record.result.status,
      record.result.moreSessionsCanMiss,
      record.createdAt
    ]);
  }

  const content = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', 'attachment; filename="history.csv"');
  return res.send(content);
}

module.exports = { show, apiList, clear, csv };
