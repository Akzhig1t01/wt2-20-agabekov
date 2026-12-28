const app = require('./app');
const pool = require('./db/pool');

const port = process.env.PORT || 3000;
const server = app.listen(port, () => console.log(`Server running at http://localhost:${port}`));

let closing = false;
function shutdown() {
  if (closing) return;
  closing = true;
  server.close(async () => {
    try {
      await pool.end();
    } catch (error) {
      console.error('Could not close database pool:', error);
      process.exitCode = 1;
    }
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
