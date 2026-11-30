'use strict';

const sharp = require('sharp');
const MAX_BYTES = 5 * 1024 * 1024;

class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function validateMetadata(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new InputError('Provide image details as an object.');
  }
  const { caption = '', alt } = value;
  if (typeof caption !== 'string' || caption.length > 200) {
    throw new InputError('Caption must be 200 characters or fewer.');
  }
  if (typeof alt !== 'string' || !alt.trim() || alt.length > 300) {
    throw new InputError('Add alternative text of 1–300 characters.');
  }
  return { caption: caption.trim(), alt: alt.trim() };
}

async function normalizeImage(encoded) {
  if (typeof encoded !== 'string' || !encoded.length || encoded.length > Math.ceil(MAX_BYTES / 3) * 4) {
    throw new InputError('Choose an image up to 5 MiB.');
  }
  if (encoded.length % 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)) {
    throw new InputError('The image data is invalid.');
  }
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.length > MAX_BYTES || bytes.toString('base64') !== encoded) {
    throw new InputError('Choose a valid image up to 5 MiB.');
  }
  try {
    const image = sharp(bytes, { limitInputPixels: 25000000, failOn: 'warning' });
    const metadata = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(metadata.format) || (metadata.pages || 1) > 1) {
      throw new Error('Unsupported format');
    }
    // Re-encoding requires a full decode and strips embedded metadata.
    return await image.rotate().webp({ quality: 90 }).toBuffer();
  } catch {
    throw new InputError('Use a complete, non-animated JPEG, PNG or WebP image (up to 25 million pixels).');
  }
}

module.exports = { MAX_BYTES, InputError, validateMetadata, normalizeImage };
