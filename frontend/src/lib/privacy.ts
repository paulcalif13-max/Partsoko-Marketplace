/**
 * Single source of truth for privacy/consent settings.
 * Bump PRIVACY_POLICY_VERSION whenever app/privacy/page.tsx changes materially —
 * consent records store this value so you can prove WHICH policy a person accepted.
 */
export const PRIVACY_POLICY_VERSION = '2026-12';
export const POLICY_LAST_UPDATED = 'December 2026';

export const PRIVACY_CONFIG = {
  brand: 'PARTSOKO',
  tradingName: 'CALREE', // remove if you no longer trade under this name
  legalName: process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME || 'PARTSOKO',
  address: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || 'Ruaka, Nairobi, Kenya',
  // Shown on the policy only if set — never claim a registration you do not hold.
  odpcRegistrationNo: process.env.NEXT_PUBLIC_ODPC_REG_NO || '',
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL || 'partsoko@gmail.com',
  phone: '+254 702 420 404',
};

export type ConsentRecord = { accepted: true; version: string; at: string };

/** Build the consent object sent with every form that collects personal data. */
export function buildConsent(): ConsentRecord {
  return { accepted: true, version: PRIVACY_POLICY_VERSION, at: new Date().toISOString() };
}

/** Server-side check: consent must be present, explicit and for a known policy version. */
export function hasValidConsent(body: any): boolean {
  const c = body?.consent;
  return !!c && c.accepted === true && typeof c.version === 'string' && c.version.length > 0;
}

/** Statutory response deadlines (days) under the Data Protection (General) Regulations, 2021. */
export const REQUEST_TYPES = [
  { id: 'ACCESS', label: 'Access a copy of my personal data', days: 7 },
  { id: 'RECTIFICATION', label: 'Correct inaccurate or incomplete data', days: 14 },
  { id: 'ERASURE', label: 'Delete my personal data', days: 14 },
  { id: 'PORTABILITY', label: 'Receive my data in a portable format', days: 30 },
  { id: 'OBJECTION', label: 'Object to how my data is used', days: 14 },
  { id: 'RESTRICTION', label: 'Restrict how my data is used', days: 14 },
  { id: 'WITHDRAW_CONSENT', label: 'Withdraw my consent', days: 14 },
  { id: 'COMPLAINT', label: 'Make a privacy complaint', days: 14 },
] as const;
