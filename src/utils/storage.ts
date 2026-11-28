import type { AppData } from '../types';
import { encrypt, decrypt } from './crypto';

const STORAGE_KEY = 'expense_tracker_data';

// Monotonic epoch prevents in-flight async saveData() calls from writing back after clearData()
let storageEpoch = 0;

/**
 * Checks whether encrypted app data currently exists in localStorage.
 */
export function hasStoredData(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

/**
 * Loads and decrypts application data from localStorage.
 * Returns null if no data exists, or if decryption or JSON parsing fails.
 */
export async function loadData(): Promise<AppData | null> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const decrypted = await decrypt(raw);
    if (!decrypted) {
      return null;
    }

    const parsed = JSON.parse(decrypted) as AppData;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.expenses) ||
      !Array.isArray(parsed.categories)
    ) {
      return null;
    }

    return parsed;
  } catch (error) {
    console.error('Failed to load or decrypt expense tracker data:', error);
    return null;
  }
}

/**
 * Encrypts and saves application data to localStorage.
 * Aborts if clearData() was called while encryption was in progress.
 */
export async function saveData(data: AppData): Promise<boolean> {
  const epochAtStart = storageEpoch;
  try {
    const json = JSON.stringify(data);
    const encrypted = await encrypt(json);

    // Ensure clearData() wasn't invoked while crypto was running
    if (epochAtStart !== storageEpoch) {
      return false;
    }

    localStorage.setItem(STORAGE_KEY, encrypted);
    return true;
  } catch (error) {
    console.error('Failed to encrypt or save expense tracker data:', error);
    return false;
  }
}

/**
 * Clears the stored expense tracker data from localStorage.
 */
export function clearData(): void {
  storageEpoch += 1;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear expense tracker data from localStorage:', error);
  }
}
