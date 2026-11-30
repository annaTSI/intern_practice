'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { InputError, validateMetadata, normalizeImage } = require('./image');
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}';
const ID = new RegExp(`^${UUID}$`);
const FILE = new RegExp(`^${UUID}\\.webp$`);

class BannerStore {
  constructor(dataDir) {
    this.dataDir = path.resolve(dataDir);
    this.manifestPath = path.join(this.dataDir, 'manifest.json');
    this.images = [];
    this.queue = Promise.resolve();
  }

  async init() {
    await fs.mkdir(this.dataDir, { recursive: true });
    let raw;
    try {
      raw = await fs.readFile(this.manifestPath, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      return this;
    }
    const manifest = JSON.parse(raw);
    if (manifest.version !== 1 || !Array.isArray(manifest.images)) throw new Error('Invalid image manifest');
    const ids = new Set();
    for (const item of manifest.images) {
      if (!item || !ID.test(item.id) || !FILE.test(item.filename) || ids.has(item.id)) {
        throw new Error('Invalid image manifest entry');
      }
      validateMetadata(item);
      const info = await fs.lstat(path.join(this.dataDir, item.filename));
      if (!info.isFile() || info.isSymbolicLink()) throw new Error('Invalid stored image');
      ids.add(item.id);
    }
    this.images = manifest.images.map(({ id, filename, caption, alt }) => ({ id, filename, caption, alt }));
    return this;
  }

  list() {
    return this.images.map(({ id, filename, caption, alt }) => ({ id, caption, alt, imageUrl: `/media/${filename}` }));
  }

  mediaPath(filename) {
    if (!FILE.test(filename) || !this.images.some((item) => item.filename === filename)) return null;
    return path.join(this.dataDir, filename);
  }

  save(value, id) {
    const operation = this.queue.then(() => this.commit(value, id));
    this.queue = operation.catch(() => {});
    return operation;
  }

  async commit(value, id) {
    const metadata = validateMetadata(value);
    const index = id === undefined ? -1 : this.images.findIndex((item) => item.id === id);
    if (id !== undefined && index < 0) throw new InputError('That image no longer exists.', 404);
    const replace = Object.hasOwn(value, 'image');
    if (index < 0 && !replace) throw new InputError('Choose an image to upload.');
    const normalized = replace ? await normalizeImage(value.image) : null;
    const previous = this.images[index];
    const filename = normalized ? `${randomUUID()}.webp` : previous.filename;
    const entry = { id: previous ? previous.id : randomUUID(), filename, ...metadata };
    const next = this.images.map((item) => ({ ...item }));
    if (index < 0) next.push(entry);
    else next[index] = entry;
    const tempManifest = path.join(this.dataDir, `${randomUUID()}.tmp`);
    const tempMedia = path.join(this.dataDir, `${randomUUID()}.tmp`);
    const newMedia = normalized ? path.join(this.dataDir, filename) : null;
    try {
      if (normalized) {
        await fs.writeFile(tempMedia, normalized, { flag: 'wx' });
        await fs.rename(tempMedia, newMedia);
      }
      await fs.writeFile(tempManifest, JSON.stringify({ version: 1, images: next }, null, 2), { flag: 'wx' });
      await fs.rename(tempManifest, this.manifestPath);
      this.images = next;
    } catch (error) {
      await Promise.allSettled([tempManifest, tempMedia, newMedia].filter(Boolean).map((file) => fs.unlink(file)));
      throw error;
    }
    return this.list().find((item) => item.id === entry.id);
  }
}

module.exports = { BannerStore };
