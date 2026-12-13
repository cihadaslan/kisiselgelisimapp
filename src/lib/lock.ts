import * as Crypto from 'expo-crypto';
import type { LockSettings } from '../types';

export const PIN_LENGTH = 4;

export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
}

export async function makeLock(pin: string, biometric: boolean): Promise<LockSettings> {
  const salt = Crypto.randomUUID();
  return { enabled: true, pinHash: await hashPin(pin, salt), salt, biometric };
}

export async function checkPin(lock: LockSettings, pin: string): Promise<boolean> {
  return (await hashPin(pin, lock.salt)) === lock.pinHash;
}

/** Arka planda bu kadar kaldıktan sonra öne gelince kilit yeniden istenir. */
export const RELOCK_AFTER_MS = 30_000;

export function shouldRelock(backgroundAt: number | null, now: number): boolean {
  return backgroundAt !== null && now - backgroundAt >= RELOCK_AFTER_MS;
}
