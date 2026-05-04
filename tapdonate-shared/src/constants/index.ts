// European countries supported by Stripe Terminal (full reader support)
export const STRIPE_TERMINAL_COUNTRIES = [
  { code: 'AT', name: 'Austria', currency: 'eur' },
  { code: 'BE', name: 'Belgium', currency: 'eur' },
  { code: 'CZ', name: 'Czech Republic', currency: 'czk' },
  { code: 'DK', name: 'Denmark', currency: 'dkk' },
  { code: 'FI', name: 'Finland', currency: 'eur' },
  { code: 'FR', name: 'France', currency: 'eur' },
  { code: 'DE', name: 'Germany', currency: 'eur' },
  { code: 'IE', name: 'Ireland', currency: 'eur' },
  { code: 'IT', name: 'Italy', currency: 'eur' },
  { code: 'LU', name: 'Luxembourg', currency: 'eur' },
  { code: 'NL', name: 'Netherlands', currency: 'eur' },
  { code: 'NO', name: 'Norway', currency: 'nok' },
  { code: 'PL', name: 'Poland', currency: 'pln' },
  { code: 'PT', name: 'Portugal', currency: 'eur' },
  { code: 'ES', name: 'Spain', currency: 'eur' },
  { code: 'SE', name: 'Sweden', currency: 'sek' },
  { code: 'CH', name: 'Switzerland', currency: 'chf' },
  { code: 'GB', name: 'United Kingdom', currency: 'gbp' },
] as const;

// Contactless limits by country (in local currency)
export const CONTACTLESS_LIMITS: Record<string, number> = {
  AT: 50, BE: 50, CZ: 500, DK: 350, FI: 50,
  FR: 50, DE: 50, IE: 50, IT: 50, LU: 50,
  NL: 50, NO: 500, PL: 100, PT: 50, ES: 50,
  SE: 400, CH: 80, GB: 100,
};

// Currency symbols
export const CURRENCY_SYMBOLS: Record<string, string> = {
  eur: '€',
  gbp: '£',
  chf: 'CHF',
  sek: 'kr',
  nok: 'kr',
  dkk: 'kr',
  pln: 'zł',
  czk: 'Kč',
};
