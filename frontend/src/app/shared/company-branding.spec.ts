import { COMPANY_BRANDS, companyBrandFor, companySignalFor, normalizeCompanySlug } from './company-branding';

describe('company branding helpers', () => {
  it('normalizes company slugs case-insensitively', () => {
    expect(normalizeCompanySlug(' Google ')).toBe('google');
    expect(normalizeCompanySlug('Open AI')).toBe('openai');
    expect(normalizeCompanySlug('Byte Dance')).toBe('bytedance');
  });

  it('falls back to a monogram for unknown companies', () => {
    const brand = companyBrandFor('unknown-company');

    expect(brand).toEqual({
      slug: 'unknown-company',
      label: 'Unknown Company',
      monogram: 'U',
    });
  });

  it('prioritizes the current company route in a multi-company signal', () => {
    const signal = companySignalFor(['amazon', 'google', 'meta'], 'google');

    expect(signal?.primary.slug).toBe('google');
    expect(signal?.overflowCount).toBe(2);
    expect(signal?.ariaLabel).toBe('Company prep signal: Google and 2 more');
  });

  it('has registry entries for all currently tagged companies', () => {
    const currentCompanySlugs = [
      'agoda',
      'airbnb',
      'airwallex',
      'anduril',
      'amazon',
      'american-express',
      'apple',
      'atlassian',
      'autodesk',
      'binance',
      'bloomberg',
      'booking-com',
      'bytedance',
      'capital-one',
      'cisco',
      'cloudflare',
      'coinbase',
      'crowdstrike',
      'datadog',
      'de-shaw',
      'deel',
      'disney',
      'doordash',
      'elevenlabs',
      'epam',
      'expedia',
      'gitlab',
      'goldman-sachs',
      'google',
      'ibm',
      'intuit',
      'jpmorgan',
      'meta',
      'microsoft',
      'morgan-stanley',
      'netflix',
      'notion',
      'okta',
      'openai',
      'oracle',
      'palo-alto-networks',
      'postman',
      'revolut',
      'rippling',
      'salesforce',
      'servicenow',
      'shopee',
      'spotify',
      'stripe',
      'tesla',
      'uber',
      'uipath',
      'verkada',
      'visa',
      'walmart',
      'waymo',
      'wix',
      'xai',
      'yahoo',
      'zalando',
      'zscaler',
    ];

    expect(currentCompanySlugs.every((slug) => !!COMPANY_BRANDS[slug])).toBeTrue();
  });
});

