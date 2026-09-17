const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

const ID_LENGTH = 20;

/**
 * Generates a Firestore-style 20-character document id without the
 * Firestore SDK — replaces utils/getFirestoreId.
 */
export function generateSessionId(): string {
  const bytes = new Uint8Array(ID_LENGTH);
  crypto.getRandomValues(bytes);

  let id = "";

  for (const byte of bytes) {
    id += ALPHABET[byte % ALPHABET.length];
  }

  return id;
}
