const cache = new Map();
const TTL = 10 * 60 * 1000;

function failure(statusCode, message) {
  return Object.assign(new Error(message), { statusCode });
}

async function holidays(year) {
  if (!/^\d{4}$/.test(String(year)) || Number(year) < 1900 || Number(year) > 2100) {
    throw failure(400, 'Year must be between 1900 and 2100.');
  }
  const base = (process.env.NAGER_DATE_BASE_URL || 'https://date.nager.at/api/v3').replace(/\/$/, '');
  const key = `${base}:${year}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.time < TTL) return cached.data;

  let response;
  try {
    response = await fetch(`${base}/PublicHolidays/${year}/KZ`, { signal: AbortSignal.timeout(5000) });
    if (response.status === 404) throw failure(404, 'Holiday calendar not found.');
    if (!response.ok) throw failure(502, 'Holiday service is unavailable.');
    const raw = await response.json();
    if (!Array.isArray(raw) || raw.some(item => !item || typeof item.date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(item.date) || typeof item.name !== 'string' ||
      Number.isNaN(Date.parse(item.date)))) {
      throw failure(502, 'Invalid holiday service response.');
    }
    const data = raw.map(item => ({
      date: item.date,
      name: item.name,
      localName: typeof item.localName === 'string' ? item.localName : item.name,
      dayOfWeek: new Date(`${item.date}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })
    }));
    cache.set(key, { time: Date.now(), data });
    return data;
  } catch (error) {
    if (error.statusCode) throw error;
    if (error.name === 'TimeoutError' || error.name === 'AbortError') throw failure(504, 'Holiday service timed out.');
    throw failure(502, 'Holiday service is unavailable.');
  }
}

module.exports = { holidays };
