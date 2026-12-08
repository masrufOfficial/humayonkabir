import crypto from 'crypto';
import { promisify } from 'util';

const scryptAsync = promisify(crypto.scrypt);

type Argon2Fn = (
  algorithm: 'argon2id',
  parameters: {
    message: Buffer;
    nonce: Buffer;
    parallelism: number;
    tagLength: number;
    memory: number;
    passes: number;
  },
  callback: (err: Error | null, derivedKey: Buffer) => void
) => void;

function getNativeArgon2(): Argon2Fn | null {
  const fn = (crypto as unknown as { argon2?: Argon2Fn }).argon2;
  return typeof fn === 'function' ? fn : null;
}

const ARGON2_MEMORY = 19456; // 19 MiB (OWASP recommended minimum for Argon2id)
const ARGON2_PASSES = 2;
const ARGON2_PARALLELISM = 1;
const ARGON2_TAG_LENGTH = 32;

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const argon2Fn = getNativeArgon2();

  if (argon2Fn) {
    const derived = await new Promise<Buffer>((resolve, reject) => {
      argon2Fn(
        'argon2id',
        {
          message: Buffer.from(password, 'utf8'),
          nonce: salt,
          memory: ARGON2_MEMORY,
          passes: ARGON2_PASSES,
          parallelism: ARGON2_PARALLELISM,
          tagLength: ARGON2_TAG_LENGTH,
        },
        (err, key) => {
          if (err) reject(err);
          else resolve(key);
        }
      );
    });
    return `$argon2id$m=${ARGON2_MEMORY},t=${ARGON2_PASSES},p=${ARGON2_PARALLELISM}$${salt.toString('base64')}$${derived.toString('base64')}`;
  }

  // Fallback for Node < 24.7
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `$scrypt$N=16384,r=8,p=1$${salt.toString('base64')}$${derived.toString('base64')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  try {
    if (storedHash.startsWith('$argon2id$')) {
      const parts = storedHash.split('$');
      // ['', 'argon2id', 'm=...,t=...,p=...', saltB64, hashB64]
      if (parts.length !== 5) return false;
      const params: Record<string, number> = {};
      for (const pair of parts[2].split(',')) {
        const [k, v] = pair.split('=');
        params[k] = Number(v);
      }
      const salt = Buffer.from(parts[3], 'base64');
      const expected = Buffer.from(parts[4], 'base64');
      const argon2Fn = getNativeArgon2();
      if (!argon2Fn) return false;

      const derived = await new Promise<Buffer>((resolve, reject) => {
        argon2Fn(
          'argon2id',
          {
            message: Buffer.from(password, 'utf8'),
            nonce: salt,
            memory: params.m || ARGON2_MEMORY,
            passes: params.t || ARGON2_PASSES,
            parallelism: params.p || ARGON2_PARALLELISM,
            tagLength: expected.length,
          },
          (err, key) => {
            if (err) reject(err);
            else resolve(key);
          }
        );
      });

      if (derived.length !== expected.length) return false;
      return crypto.timingSafeEqual(derived, expected);
    }

    if (storedHash.startsWith('$scrypt$')) {
      const parts = storedHash.split('$');
      if (parts.length !== 5) return false;
      const salt = Buffer.from(parts[3], 'base64');
      const expected = Buffer.from(parts[4], 'base64');
      const derived = (await scryptAsync(password, salt, expected.length)) as Buffer;
      if (derived.length !== expected.length) return false;
      return crypto.timingSafeEqual(derived, expected);
    }

    return false;
  } catch {
    return false;
  }
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 10) return 'Password must be at least 10 characters long.';
  if (!/[A-Z]/.test(password)) return 'Password must include at least one uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Password must include at least one lowercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must include at least one number.';
  return null;
}
