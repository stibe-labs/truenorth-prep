export const BRAND = {
  name: 'TrueNorth Prep',
  tagline: 'Canadian Law Enforcement & Border Services Exam Simulator',
  domain: 'truenorthprep.ca',
  supportEmail: 'support@truenorthprep.ca',
  privacyEmail: 'privacy@truenorthprep.ca',
  privacyOfficer: 'Privacy Officer, TrueNorth Prep Inc.',
  legalEntity: 'TrueNorth Prep Education Inc.',
  address: '100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada',
  phone: '+1 (416) 555-0194',
  bundlePriceCents: 12900,
  bundleAccessDays: 365,
  singleDefaultPriceCents: 4900,
  singleDefaultAccessDays: 180,
  disclaimer:
    'TrueNorth Prep is an independent exam preparation platform and is not affiliated with, endorsed by, or connected to the Ontario Association of Chiefs of Police (OACP), TNT Justice Consultants, SIGMA Assessment Systems, Canada Border Services Agency (CBSA), Royal Canadian Mounted Police (RCMP), Justice Institute of British Columbia (JIBC), or any municipal, provincial, or federal agency.',
} as const;

export function formatCAD(cents: number): string {
  const dollars = cents / 100;
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: dollars % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}
