import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
const keyLength = 64;
const scryptOptions = { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 };

function deriveKey(password: string, salt: string, length: number, options = scryptOptions) {
  return new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, length, options, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(Buffer.from(derivedKey));
    });
  });
}

export const passwordPolicy = "รหัสผ่านต้องมีอย่างน้อย 12 ตัวอักษร";

export function isPasswordValid(password: string) {
  return password.length >= 12;
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await deriveKey(password, salt, keyLength);
  return `scrypt$16384$8$1$${salt}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, n, r, p, salt, encodedKey] = storedHash.split("$");
  if (algorithm !== "scrypt" || !n || !r || !p || !salt || !encodedKey) return false;
  const expectedKey = Buffer.from(encodedKey, "hex");
  const derivedKey = await deriveKey(password, salt, expectedKey.length, { N: Number(n), r: Number(r), p: Number(p), maxmem: 32 * 1024 * 1024 });
  return expectedKey.length === derivedKey.length && timingSafeEqual(expectedKey, derivedKey);
}
