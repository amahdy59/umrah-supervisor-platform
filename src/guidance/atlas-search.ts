/** Accept Arabic and Western gate numbers and ignore Arabic vowel marks. */
export function normalizeAtlasSearch(value: string): string {
  return value.normalize('NFKC').toLowerCase()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0))
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').trim();
}

export function matchesAtlasSearch(query: string, ...content: unknown[]): boolean {
  const normalized = normalizeAtlasSearch(query);
  const haystack = normalizeAtlasSearch(content.map((value) => typeof value === 'string' ? value : JSON.stringify(value ?? '')).join(' '));
  return normalized.split(' ').every((word) => haystack.includes(word));
}
