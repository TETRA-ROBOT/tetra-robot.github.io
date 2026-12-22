/**
 * API lib/vpn/wireguard-keys 대역. 원본은 Node crypto 의 X25519(generateKeyPairSync)로 키를 만드는데 브라우저에는 동기 방식이 없다.
 * 데모의 VPN 화면은 실제로 연결하지 않으므로 모양(32 바이트 base64)만 같은 값을 준다. 공개 키는 개인 키에서 늘 같게 나온다(진짜 X25519 아님).
 */
const KEY_BYTES = 32;
const KEY_PATTERN = /^[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]=$/;

export interface WireguardKeyPair {
  privateKey: string;
  publicKey: string;
}

const toBase64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string): Uint8Array => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

export function isWireguardKey(key: unknown): key is string {
  if (typeof key !== 'string' || !KEY_PATTERN.test(key)) return false;
  try { return fromBase64(key).length === KEY_BYTES; } catch { return false; }
}

/** 개인 키에서 늘 같은 32 바이트를 만든다 (FNV-1a 를 바이트마다 이어 섞음) */
export function publicKeyFromPrivate(privateKey: string): string {
  if (!isWireguardKey(privateKey)) throw new Error('not a WireGuard key');
  const input = fromBase64(privateKey);
  const out = new Uint8Array(KEY_BYTES);
  let h = 0x811c9dc5;
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < KEY_BYTES; i++) {
      h = Math.imul(h ^ input[(i * 7 + round) % KEY_BYTES] ^ i, 0x01000193) >>> 0;
      out[i] = (h >>> 24) ^ (h & 0xff);
    }
  }
  return toBase64(out);
}

export function generateWireguardKeyPair(): WireguardKeyPair {
  const raw = globalThis.crypto.getRandomValues(new Uint8Array(KEY_BYTES));
  // WireGuard 처럼 clamp
  raw[0] &= 248;
  raw[31] = (raw[31] & 127) | 64;
  const privateKey = toBase64(raw);
  return { privateKey, publicKey: publicKeyFromPrivate(privateKey) };
}
