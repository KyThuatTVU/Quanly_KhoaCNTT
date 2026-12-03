/**
 * src/middleware/upload.middleware.js
 * 5-Layer Hardened Image Upload Middleware (Multer Memory + Sharp Re-Encoding):
 *  1. Strict file count (1) & file size limit (5MB) in memory
 *  2. MIME whitelist pre-filter
 *  3. Real magic-byte & dimension verification via Sharp + Decompression Bomb guard (<= 20MP)
 *  4. Cryptographic random filename (16 random bytes hex) + extension from verified format (never client originalname)
 *  5. Auto-orient (EXIF rotate), strip EXIF metadata & re-encode pixels via Sharp to neutralize polyglot payloads
 */
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import fsSync from 'fs';
import crypto from 'crypto';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import config from '../config/index.js';
import { AppError } from '../common/errors/AppError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Target the frontend's public assets directory
const UPLOAD_DIR = path.join(__dirname, '../../../frontend/assets/images/uploads');

// Ensure the upload directory exists (create recursively if needed)
if (!fsSync.existsSync(UPLOAD_DIR)) {
  fsSync.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const MAX_INPUT_PIXELS = 20_000_000; // 20MP Decompression Bomb Guard
const MAX_DIMENSION = 1920;          // Max width/height without enlarging
const FORMAT_TO_EXT = {
  jpeg: '.jpg',
  jpg: '.jpg',
  png: '.png',
  webp: '.webp',
  gif: '.gif'
};

// Layer 1 & 2: Hold upload in RAM first so untrusted bytes never touch disk unverified
const rawUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (_req, file, cb) => {
    if (config.upload.allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError('Chỉ chấp nhận file ảnh (jpeg, png, webp, gif)!', 400), false);
    }
  },
  limits: {
    fileSize: config.upload.maxSizeBytes,
    files: 1
  }
}).single('image');

/**
 * Verify magic bytes, re-encode via Sharp (stripping EXIF/polyglot data), and write safely to disk.
 */
async function verifyAndPersistImage(file) {
  let metadata;
  try {
    metadata = await sharp(file.buffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: 'error'
    }).metadata();
  } catch {
    throw new AppError('Tệp tải lên không phải ảnh hợp lệ hoặc vượt quá giới hạn độ phân giải (20MP).', 400);
  }

  const format = String(metadata.format || '').toLowerCase();
  const safeExt = FORMAT_TO_EXT[format];
  if (!safeExt || !metadata.width || !metadata.height) {
    throw new AppError('Định dạng ảnh thực tế không được hỗ trợ (chỉ cho phép JPEG, PNG, WEBP, GIF).', 400);
  }

  // Layer 4: Cryptographic random filename (never uses client filename/extension)
  const safeFilename = `upload-${crypto.randomBytes(16).toString('hex')}${safeExt}`;
  const destPath = path.join(UPLOAD_DIR, safeFilename);

  // Layer 5: Auto-orient & re-encode pixels (strips EXIF metadata & neutralizes polyglot payloads)
  let outputBuffer;
  if (format === 'gif') {
    outputBuffer = await sharp(file.buffer, { animated: true, limitInputPixels: MAX_INPUT_PIXELS })
      .gif()
      .toBuffer();
  } else {
    let pipeline = sharp(file.buffer, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate() // auto-rotate by EXIF orientation and strip EXIF metadata by default
      .resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: 'inside',
        withoutEnlargement: true
      });

    if (format === 'jpeg' || format === 'jpg') {
      pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true });
    } else if (format === 'png') {
      pipeline = pipeline.png({ compressionLevel: 7 });
    } else if (format === 'webp') {
      pipeline = pipeline.webp({ quality: 82 });
    }
    outputBuffer = await pipeline.toBuffer();
  }

  await fs.writeFile(destPath, outputBuffer, { mode: 0o644 });

  // Populate standard Multer disk properties so downstream controllers stay 100% compatible
  file.filename = safeFilename;
  file.path = destPath;
  file.destination = UPLOAD_DIR;
  file.size = outputBuffer.length;
  file.buffer = undefined; // Release RAM immediately
}

/**
 * Drop-in Express middleware compatible with all existing upload routes.
 */
export function uploadSingle(req, res, next) {
  rawUpload(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      return next(new AppError(`Lỗi upload: ${err.message}`, 400));
    }
    if (err) {
      return next(err);
    }
    if (!req.file) {
      return next();
    }
    try {
      await verifyAndPersistImage(req.file);
      return next();
    } catch (verifyErr) {
      return next(verifyErr);
    }
  });
}

// Wrap uploadSingle in a promise so controllers can use async/await
export function handleUpload(req, res) {
  return new Promise((resolve, reject) => {
    uploadSingle(req, res, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}
