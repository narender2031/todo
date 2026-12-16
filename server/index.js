const fs = require('fs');
const path = require('path');
const { createApp } = require('./app');
const { DEFAULT_DB_PATH, openDatabase } = require('./db');

async function start() {
  const port = Number(process.env.PORT || 3000);
  const databasePath = process.env.SQLITE_DB_PATH || DEFAULT_DB_PATH;
  const databaseDirectory = path.dirname(databasePath);

  fs.mkdirSync(databaseDirectory, { recursive: true });

  const database = await openDatabase(databasePath);
  const app = createApp({ database });
  const server = app.listen(port, () => {
    console.log(`Todo API listening on port ${port}`);
  });

  async function shutdown(signal) {
    console.log(`Received ${signal}. Shutting down Todo API.`);

    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });

    await database.close();
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

if (require.main === module) {
  start().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = { start };
