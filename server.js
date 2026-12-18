const app = require('./app');
const { initializeHistory } = require('./lib/storage');

const PORT = Number(process.env.PORT) || 3000;

initializeHistory()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Could not start the server:', error);
    process.exitCode = 1;
  });
