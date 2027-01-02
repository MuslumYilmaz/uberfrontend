// Single source of truth for company preview pages that are fully authored (no catalog samples).
// LEGACY entries are hard-coded template branches in company-preview.component.html.
// REGISTRY entries are keys of AUTHORED_COMPANY_PREVIEWS in
// frontend/src/app/shared/company-previews/authored-company-previews.ts and the content-free list in
// authored-company-slugs.ts (both kept in sync by authored-companies.test.mjs).
export const LEGACY_AUTHORED_COMPANIES = ['google', 'openai', 'netflix'];
export const REGISTRY_AUTHORED_COMPANIES = ['waymo', 'elevenlabs', 'datadog', 'intuit', 'servicenow', 'amazon', 'meta', 'revolut', 'spotify', 'jpmorgan', 'agoda', 'xai', 'shopee', 'anduril', 'gitlab', 'capital-one', 'crowdstrike', 'disney', 'cloudflare', 'binance', 'verkada', 'notion', 'airwallex', 'bloomberg', 'rippling', 'doordash', 'coinbase', 'visa', 'deel', 'goldman-sachs', 'expedia', 'american-express', 'ibm', 'cisco', 'epam', 'okta', 'uipath', 'de-shaw', 'zscaler', 'wix', 'yahoo', 'postman', 'palo-alto-networks', 'autodesk', 'morgan-stanley', 'atlassian', 'oracle', 'salesforce'];
export const AUTHORED_COMPANIES = [...LEGACY_AUTHORED_COMPANIES, ...REGISTRY_AUTHORED_COMPANIES];
export const AUTHORED_COMPANY_SET = new Set(AUTHORED_COMPANIES);
// Catalog-driven companies with an entry in COMPANY_EDITORIAL_NOTES
// (frontend/src/app/shared/company-previews/company-editorial-notes.ts). They stay catalog pages for the
// sample and count checks but publish a dated CollectionPage, so the date parity audit requires one.
export const EDITORIAL_NOTE_COMPANIES = ['walmart', 'bytedance', 'microsoft', 'tesla', 'booking-com', 'zalando', 'stripe', 'uber', 'apple', 'airbnb'];
