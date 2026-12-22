/** node:net 대역: API 의 VPN 입력 검사(lib/vpn)가 쓰는 isIP 만 */
const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

export function isIPv4(value: string): boolean { return IPV4.test(value); }

export function isIPv6(value: string): boolean {
  if (typeof value !== 'string' || !value.includes(':')) return false;
  try { new URL(`http://[${value.replace(/%.*$/, '')}]/`); return true; } catch { return false; }
}

export function isIP(value: string): 0 | 4 | 6 {
  if (isIPv4(value)) return 4;
  return isIPv6(value) ? 6 : 0;
}

export default { isIP, isIPv4, isIPv6 };
