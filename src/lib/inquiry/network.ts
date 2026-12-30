/**
 * One internet connection with IPv6 has a whole block of addresses and may use a new one for every request. The
 * first four of the eight parts name the connection, so only those count. IPv4 addresses stay as they are.
 */
export function networkOf(address: string): string {
  if (!address.includes(":") || address.includes(".")) return address;
  const [head, tail] = address.toLowerCase().split("::");
  const parts = (text: string | undefined) => (text ? text.split(":") : []);
  const [start, end] = [parts(head), parts(tail)];
  const missing = tail === undefined ? 0 : Math.max(0, 8 - start.length - end.length);
  return [...start, ...Array<string>(missing).fill("0"), ...end]
    .slice(0, 4)
    .map((part) => part.replace(/^0+(?=.)/, ""))
    .join(":");
}
