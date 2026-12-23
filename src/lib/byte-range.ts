/** The first and last byte a Range header asks for, 'invalid' when the file has none of them, null to send it all. */
export function byteRange(
  header: string | null,
  size: number,
): [number, number] | 'invalid' | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? '');
  if (!match || (!match[1] && !match[2])) return null;
  const [start, end] = match[1]
    ? [Number(match[1]), match[2] ? Number(match[2]) : size - 1]
    : [Math.max(0, size - Number(match[2])), size - 1];
  if (match[1] && match[2] && start > end) return null;
  return start >= size ? 'invalid' : [start, Math.min(end, size - 1)];
}
