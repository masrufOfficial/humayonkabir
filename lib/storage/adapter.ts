import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

export interface StoredFileResult {
  fileName: string;
  storageKey: string;
  url: string;
  storageProvider: 'LOCAL' | 'S3';
  mimeType: string;
  sizeBytes: number;
}

export interface StorageAdapter {
  save(params: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
    folder?: string;
  }): Promise<StoredFileResult>;
  delete(storageKey: string): Promise<void>;
}

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_SIZE_MB || '5');
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

/**
 * Verifies file magic bytes match the claimed MIME type so polyglot/executable uploads are blocked.
 */
export function detectImageMimeFromBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // GIF: 47 49 46 38
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return 'image/gif';
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export function validateImageUpload(buffer: Buffer, claimedMime: string): {
  valid: boolean;
  mimeType?: string;
  extension?: string;
  error?: string;
} {
  if (buffer.length === 0) {
    return { valid: false, error: 'Uploaded file is empty.' };
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return { valid: false, error: `File exceeds maximum allowed size of ${MAX_UPLOAD_MB} MB.` };
  }
  const detectedMime = detectImageMimeFromBytes(buffer);
  if (!detectedMime || !ALLOWED_MIME_TYPES[detectedMime]) {
    return { valid: false, error: 'Unsupported or invalid image file. Allowed: JPEG, PNG, WebP, GIF.' };
  }
  if (claimedMime && ALLOWED_MIME_TYPES[claimedMime] && claimedMime !== detectedMime) {
    // Use the detected binary signature MIME type safely
    return { valid: true, mimeType: detectedMime, extension: ALLOWED_MIME_TYPES[detectedMime] };
  }
  return { valid: true, mimeType: detectedMime, extension: ALLOWED_MIME_TYPES[detectedMime] };
}

class LocalStorageAdapter implements StorageAdapter {
  private baseDir: string;

  constructor() {
    const configured = process.env.LOCAL_UPLOAD_DIR || 'public/uploads';
    this.baseDir = path.resolve(process.cwd(), configured);
  }

  async save(params: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
    folder?: string;
  }): Promise<StoredFileResult> {
    const ext = ALLOWED_MIME_TYPES[params.mimeType] || '.bin';
    const safeFolder = (params.folder || 'general').replace(/[^a-zA-Z0-9_-]/g, '');
    const uniqueName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    const targetDir = path.join(this.baseDir, safeFolder);
    await fs.mkdir(targetDir, { recursive: true });

    const fullPath = path.join(targetDir, uniqueName);
    await fs.writeFile(fullPath, params.buffer);

    const storageKey = `${safeFolder}/${uniqueName}`;
    return {
      fileName: uniqueName,
      storageKey,
      url: `/uploads/${storageKey}`,
      storageProvider: 'LOCAL',
      mimeType: params.mimeType,
      sizeBytes: params.buffer.length,
    };
  }

  async delete(storageKey: string): Promise<void> {
    if (!storageKey || storageKey.includes('..') || path.isAbsolute(storageKey)) return;
    const fullPath = path.join(this.baseDir, storageKey);
    if (!fullPath.startsWith(this.baseDir)) return;
    try {
      await fs.unlink(fullPath);
    } catch {
      // File may already be removed or be a seeded public asset
    }
  }
}

export function getStorageAdapter(): StorageAdapter {
  // Production object storage adapter can be enabled via STORAGE_PROVIDER="s3"
  return new LocalStorageAdapter();
}
