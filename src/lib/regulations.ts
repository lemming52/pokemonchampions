// In release order. Each regulation's pool is everything from earlier
// regulations plus what it adds. To add a new one, append it here and run
// `npm run generate-data`.
export const REGULATIONS = ['M-A', 'M-B', 'M-C'] as const;
export type Regulation = typeof REGULATIONS[number];

export const CURRENT_REGULATION: Regulation = REGULATIONS[REGULATIONS.length - 1];

export function isLegalIn(introduced: Regulation, regulation: Regulation): boolean {
  return REGULATIONS.indexOf(introduced) <= REGULATIONS.indexOf(regulation);
}
