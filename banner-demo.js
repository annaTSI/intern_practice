'use strict';

const { createBannerApp } = require('./banner/app');

async function start() {
  const port = Number(process.env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be between 1 and 65535.');
  const app = await createBannerApp({ dataDir: process.env.BANNER_DATA_DIR });
  return new Promise((resolve, reject) => {
    const server = app.listen(port, '127.0.0.1', () => {
      console.log(`Banner demo: http://127.0.0.1:${port}`);
      resolve(server);
    });
    server.once('error', reject);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Banner demo could not start. Check the port and local image storage.', error.code || error.name);
    process.exitCode = 1;
  });
}

module.exports = { createBannerApp, start };
