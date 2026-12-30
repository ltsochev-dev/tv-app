const SECRET = "K3p8vQ2mX9rL5wZ0fN7bG1sH4tJ6dC9_y8S3wM1nQ5pL2";

export interface EncryptedResponse {
  v: 2;
  n: string;
  d: string;
}

/**
 * Decrypts an HTTP response containing an encrypted payload.
 *
 * Returns the original JSON response if it isn't encrypted.
 */
export async function decryptCipherResponse(
  response: Response,
): Promise<unknown> {
  const responseData: unknown = await response.json();

  if (isEncryptedResponse(responseData)) {
    return decryptPayload(responseData.d, responseData.n);
  }

  return responseData;
}

/**
 * Type guard for encrypted API responses.
 */
function isEncryptedResponse(value: unknown): value is EncryptedResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const data = value as Record<string, unknown>;

  return (
    data.v === 2 &&
    typeof data.n === "string" &&
    typeof data.d === "string" &&
    data.d.length > 0
  );
}

/**
 * Derives an AES-GCM decryption key:
 * SHA256(nonce + "|" + secret)
 */
async function deriveDecryptionKey(
  nonce: string,
  secret: string,
): Promise<CryptoKey> {
  const encoder = new TextEncoder();

  const keyMaterial = encoder.encode(`${nonce}|${secret}`);

  const hash = await crypto.subtle.digest("SHA-256", keyMaterial);

  return crypto.subtle.importKey("raw", hash, "AES-GCM", false, ["decrypt"]);
}

/**
 * Decrypts a Base64URL-encoded AES-GCM payload.
 *
 * Payload layout:
 * [12-byte IV][ciphertext + 16-byte authentication tag]
 */
async function decryptPayload(
  encryptedPayload: string,
  nonce: string,
): Promise<unknown> {
  if (!globalThis.crypto?.subtle) {
    throw new Error(
      "[secureDecrypt] Decryption requires browser crypto support",
    );
  }

  const key = await deriveDecryptionKey(nonce, SECRET);

  const payloadBytes = decodeBase64Url(encryptedPayload);

  if (payloadBytes.length < 28) {
    throw new Error("[secureDecrypt] Invalid encrypted payload");
  }

  const initializationVector = payloadBytes.slice(0, 12);
  const ciphertext = payloadBytes.slice(12);

  const decryptedBuffer = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: initializationVector,
    },
    key,
    ciphertext,
  );

  const decryptedText = new TextDecoder().decode(decryptedBuffer);

  try {
    return JSON.parse(decryptedText) as unknown;
  } catch {
    return decryptedText;
  }
}

/**
 * Decodes a Base64URL string into binary data.
 */
function decodeBase64Url(encodedValue: string): Uint8Array {
  const base64 = encodedValue
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(encodedValue.length / 4) * 4, "=");

  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);

  for (let index = 0; index < binaryString.length; index++) {
    bytes[index] = binaryString.charCodeAt(index);
  }

  return bytes;
}

export function generateNonce() {
  const randomBytes = new Uint8Array(16);

  crypto.getRandomValues(randomBytes);

  // Convert bytes to a binary string.
  let binaryString = "";

  for (const byte of randomBytes) {
    binaryString += String.fromCharCode(byte);
  }

  // Encode as Base64URL.
  return btoa(binaryString)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
