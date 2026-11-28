/**
 * AES-GCM encryption utility using Web Crypto API.
 * Uses PBKDF2 to derive an AES-GCM key deterministically from VITE_ENCRYPTION_KEY.
 */

const ENCRYPTION_KEY = import.meta.env.VITE_ENCRYPTION_KEY;

// Fixed salt for deterministic key derivation
const FIXED_SALT = new Uint8Array([
  0x65, 0x78, 0x70, 0x65, 0x6e, 0x73, 0x65, 0x5f, 0x74, 0x72, 0x61, 0x63, 0x6b,
  0x65, 0x72, 0x5f,
]); // "expense_tracker_"

let cachedCryptoKey: CryptoKey | null = null;

/**
 * Derives and caches an AES-GCM CryptoKey using PBKDF2.
 */
async function getDerivedKey(): Promise<CryptoKey> {
  if (cachedCryptoKey) {
    return cachedCryptoKey;
  }

  const encoder = new TextEncoder();
  const rawKeyData = encoder.encode(ENCRYPTION_KEY);

  const baseKey = await window.crypto.subtle.importKey(
    "raw",
    rawKeyData,
    { name: "PBKDF2" },
    false,
    ["deriveKey"],
  );

  cachedCryptoKey = await window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: FIXED_SALT,
      iterations: 100000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );

  return cachedCryptoKey;
}

/**
 * Converts a Uint8Array into a Base64 string in chunks to prevent stack overflow.
 */
function bufferToBase64(buffer: Uint8Array): string {
  let binary = "";
  const chunkSize = 8192;
  for (let i = 0; i < buffer.length; i += chunkSize) {
    const chunk = buffer.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/**
 * Decodes a Base64 string into a Uint8Array.
 */
function base64ToBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encrypts a plaintext string with AES-GCM.
 * Generates a random 12-byte IV, prepends it to the ciphertext, and encodes to base64.
 */
export async function encrypt(plaintext: string): Promise<string> {
  if (!plaintext || plaintext.trim() === "") {
    return "";
  }

  const key = await getDerivedKey();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoder = new TextEncoder();
  const encodedData = encoder.encode(plaintext);

  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
    },
    key,
    encodedData,
  );

  // Combine IV (12 bytes) and ciphertext (including auth tag)
  const combined = new Uint8Array(iv.length + ciphertextBuffer.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertextBuffer), iv.length);

  return bufferToBase64(combined);
}

/**
 * Decrypts a base64-encoded string (containing 12-byte IV + ciphertext) with AES-GCM.
 */
export async function decrypt(ciphertext: string): Promise<string> {
  if (!ciphertext || ciphertext.trim() === "") {
    return "";
  }

  const combined = base64ToBuffer(ciphertext);
  // AES-GCM requires at least 12 bytes IV + 16 bytes auth tag = 28 bytes
  if (combined.length < 28) {
    throw new Error("Invalid ciphertext length");
  }

  const iv = new Uint8Array(
    combined.buffer.slice(combined.byteOffset, combined.byteOffset + 12),
  );
  const data = new Uint8Array(combined.buffer.slice(combined.byteOffset + 12));
  const key = await getDerivedKey();

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: iv as Uint8Array<ArrayBuffer>,
    },
    key,
    data as Uint8Array<ArrayBuffer>,
  );

  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}
