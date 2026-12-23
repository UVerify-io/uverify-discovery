// The first certificate UVerify recorded on mainnet
export const DEMO_TEXT = 'Hello World';
export const DEMO_FINGERPRINT =
  'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e';

const FINGERPRINT = /(?<![0-9a-f])[0-9a-f]{64}(?![0-9a-f])/;

export async function sha256Hex(data: BufferSource): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Finds a SHA-256 fingerprint in pasted input. Accepts uppercase, surrounding
 * text, certificate URLs and grouped notation such as "a5 91 a6 …". The API
 * only knows lowercase hashes, so the result is always lowercase.
 */
export function extractFingerprint(input: string): string | null {
  const lowercase = input.toLowerCase();
  const match =
    lowercase.match(FINGERPRINT) ??
    lowercase.replace(/\s+/g, '').match(FINGERPRINT);
  return match ? match[0] : null;
}

export function isFingerprint(input: string): boolean {
  return /^[0-9a-f]{64}$/i.test(input.trim());
}

export function certificateUrl(fingerprint: string): string {
  return `https://app.uverify.io/verify/${fingerprint}`;
}
