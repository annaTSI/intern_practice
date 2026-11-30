'use strict';

const express = require('express');
const path = require('node:path');
const { BannerStore } = require('./store');
const { InputError } = require('./image');

async function createBannerApp({ dataDir = path.join(__dirname, '..', '.banner-data') } = {}) {
  const store = await new BannerStore(dataDir).init();
  const app = express();
  app.disable('x-powered-by');
  app.locals.store = store;
  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
    });
    const hosts = [`127.0.0.1:${req.socket.localPort}`, `localhost:${req.socket.localPort}`];
    if (!hosts.includes(req.get('host'))) return res.status(403).json({ error: 'Use the local demo address.' });
    if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) {
      if (req.get('origin') !== `http://${req.get('host')}`) {
        return res.status(403).json({ error: 'Open this form from the local demo address.' });
      }
      if (!req.is('application/json')) return res.status(415).json({ error: 'Send image details as JSON.' });
    }
    next();
  });
  app.use(express.json({ limit: '7mb', strict: true }));
  const publicDir = path.join(__dirname, 'public');
  app.get('/', (req, res) => res.sendFile(path.join(publicDir, 'index.html')));
  app.get('/images', (req, res) => res.sendFile(path.join(publicDir, 'images.html')));
  app.use('/assets', express.static(publicDir, { index: false, dotfiles: 'deny' }));
  app.get('/api/images', (req, res) => res.json(store.list()));
  app.post('/api/images', async (req, res) => res.status(201).json(await store.save(req.body)));
  app.patch('/api/images/:id', async (req, res) => res.json(await store.save(req.body, req.params.id)));
  app.get('/media/:filename', (req, res, next) => {
    const file = store.mediaPath(req.params.filename);
    if (!file) return res.status(404).json({ error: 'Image not found.' });
    res.type('webp').sendFile(file, (error) => { if (error) next(error); });
  });
  app.use((req, res) => res.status(404).json({ error: 'Page not found.' }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Choose an image up to 5 MiB.' });
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'The submitted data is invalid.' });
    if (error instanceof InputError) return res.status(error.status).json({ error: error.message });
    console.error('Banner storage request failed:', error.code || error.name);
    return res.status(500).json({ error: 'Images could not be saved or loaded. Please try again.' });
  });
  return app;
}

module.exports = { createBannerApp };
