import { InjectionToken } from '@angular/core';
import type { AuthoredCompanyPreview } from './authored-company-preview.model';
import { AGODA_COMPANY_PREVIEW } from './agoda-preview-content';
import { AMAZON_COMPANY_PREVIEW } from './amazon-preview-content';
import { DATADOG_COMPANY_PREVIEW } from './datadog-preview-content';
import { ELEVENLABS_COMPANY_PREVIEW } from './elevenlabs-preview-content';
import { INTUIT_COMPANY_PREVIEW } from './intuit-preview-content';
import { JPMORGAN_COMPANY_PREVIEW } from './jpmorgan-preview-content';
import { META_COMPANY_PREVIEW } from './meta-preview-content';
import { REVOLUT_COMPANY_PREVIEW } from './revolut-preview-content';
import { SERVICENOW_COMPANY_PREVIEW } from './servicenow-preview-content';
import { SHOPEE_COMPANY_PREVIEW } from './shopee-preview-content';
import { ANDURIL_COMPANY_PREVIEW } from './anduril-preview-content';
import { GITLAB_COMPANY_PREVIEW } from './gitlab-preview-content';
import { CAPITALONE_COMPANY_PREVIEW } from './capital-one-preview-content';
import { CROWDSTRIKE_COMPANY_PREVIEW } from './crowdstrike-preview-content';
import { DISNEY_COMPANY_PREVIEW } from './disney-preview-content';
import { CLOUDFLARE_COMPANY_PREVIEW } from './cloudflare-preview-content';
import { BINANCE_COMPANY_PREVIEW } from './binance-preview-content';
import { VERKADA_COMPANY_PREVIEW } from './verkada-preview-content';
import { NOTION_COMPANY_PREVIEW } from './notion-preview-content';
import { AIRWALLEX_COMPANY_PREVIEW } from './airwallex-preview-content';
import { BLOOMBERG_COMPANY_PREVIEW } from './bloomberg-preview-content';
import { RIPPLING_COMPANY_PREVIEW } from './rippling-preview-content';
import { DOORDASH_COMPANY_PREVIEW } from './doordash-preview-content';
import { COINBASE_COMPANY_PREVIEW } from './coinbase-preview-content';
import { VISA_COMPANY_PREVIEW } from './visa-preview-content';
import { DEEL_COMPANY_PREVIEW } from './deel-preview-content';
import { GOLDMAN_SACHS_COMPANY_PREVIEW } from './goldman-sachs-preview-content';
import { EXPEDIA_COMPANY_PREVIEW } from './expedia-preview-content';
import { AMERICAN_EXPRESS_COMPANY_PREVIEW } from './american-express-preview-content';
import { IBM_COMPANY_PREVIEW } from './ibm-preview-content';
import { CISCO_COMPANY_PREVIEW } from './cisco-preview-content';
import { EPAM_COMPANY_PREVIEW } from './epam-preview-content';
import { OKTA_COMPANY_PREVIEW } from './okta-preview-content';
import { UIPATH_COMPANY_PREVIEW } from './uipath-preview-content';
import { DE_SHAW_COMPANY_PREVIEW } from './de-shaw-preview-content';
import { ZSCALER_COMPANY_PREVIEW } from './zscaler-preview-content';
import { WIX_COMPANY_PREVIEW } from './wix-preview-content';
import { YAHOO_COMPANY_PREVIEW } from './yahoo-preview-content';
import { POSTMAN_COMPANY_PREVIEW } from './postman-preview-content';
import { PALO_ALTO_NETWORKS_COMPANY_PREVIEW } from './palo-alto-networks-preview-content';
import { AUTODESK_COMPANY_PREVIEW } from './autodesk-preview-content';
import { MORGAN_STANLEY_COMPANY_PREVIEW } from './morgan-stanley-preview-content';
import { ATLASSIAN_COMPANY_PREVIEW } from './atlassian-preview-content';
import { ORACLE_COMPANY_PREVIEW } from './oracle-preview-content';
import { SALESFORCE_COMPANY_PREVIEW } from './salesforce-preview-content';
import { SPOTIFY_COMPANY_PREVIEW } from './spotify-preview-content';
import { WAYMO_COMPANY_PREVIEW } from './waymo-preview-content';
import { XAI_COMPANY_PREVIEW } from './xai-preview-content';

/**
 * Registry of data-driven authored company previews, keyed by company slug.
 * Adding a company means adding its `<slug>-preview-content.ts` module here, the same slug in
 * authored-company-slugs.ts and in frontend/scripts/authored-companies.mjs (REGISTRY_AUTHORED_COMPANIES),
 * and tagging at least one catalog question with `companies: ["<slug>"]` so the route is prerendered and listed.
 * Only lazily loaded company components may import this file: it pulls every content module with it.
 */
export const AUTHORED_COMPANY_PREVIEWS: Readonly<Record<string, AuthoredCompanyPreview>> = {
  waymo: WAYMO_COMPANY_PREVIEW,
  elevenlabs: ELEVENLABS_COMPANY_PREVIEW,
  datadog: DATADOG_COMPANY_PREVIEW,
  intuit: INTUIT_COMPANY_PREVIEW,
  servicenow: SERVICENOW_COMPANY_PREVIEW,
  amazon: AMAZON_COMPANY_PREVIEW,
  meta: META_COMPANY_PREVIEW,
  revolut: REVOLUT_COMPANY_PREVIEW,
  spotify: SPOTIFY_COMPANY_PREVIEW,
  jpmorgan: JPMORGAN_COMPANY_PREVIEW,
  agoda: AGODA_COMPANY_PREVIEW,
  xai: XAI_COMPANY_PREVIEW,
  shopee: SHOPEE_COMPANY_PREVIEW,
  anduril: ANDURIL_COMPANY_PREVIEW,
  gitlab: GITLAB_COMPANY_PREVIEW,
  'capital-one': CAPITALONE_COMPANY_PREVIEW,
  crowdstrike: CROWDSTRIKE_COMPANY_PREVIEW,
  disney: DISNEY_COMPANY_PREVIEW,
  cloudflare: CLOUDFLARE_COMPANY_PREVIEW,
  binance: BINANCE_COMPANY_PREVIEW,
  verkada: VERKADA_COMPANY_PREVIEW,
  notion: NOTION_COMPANY_PREVIEW,
  airwallex: AIRWALLEX_COMPANY_PREVIEW,
  bloomberg: BLOOMBERG_COMPANY_PREVIEW,
  rippling: RIPPLING_COMPANY_PREVIEW,
  doordash: DOORDASH_COMPANY_PREVIEW,
  coinbase: COINBASE_COMPANY_PREVIEW,
  visa: VISA_COMPANY_PREVIEW,
  deel: DEEL_COMPANY_PREVIEW,
  'goldman-sachs': GOLDMAN_SACHS_COMPANY_PREVIEW,
  expedia: EXPEDIA_COMPANY_PREVIEW,
  'american-express': AMERICAN_EXPRESS_COMPANY_PREVIEW,
  ibm: IBM_COMPANY_PREVIEW,
  cisco: CISCO_COMPANY_PREVIEW,
  epam: EPAM_COMPANY_PREVIEW,
  okta: OKTA_COMPANY_PREVIEW,
  uipath: UIPATH_COMPANY_PREVIEW,
  'de-shaw': DE_SHAW_COMPANY_PREVIEW,
  zscaler: ZSCALER_COMPANY_PREVIEW,
  wix: WIX_COMPANY_PREVIEW,
  yahoo: YAHOO_COMPANY_PREVIEW,
  postman: POSTMAN_COMPANY_PREVIEW,
  'palo-alto-networks': PALO_ALTO_NETWORKS_COMPANY_PREVIEW,
  autodesk: AUTODESK_COMPANY_PREVIEW,
  'morgan-stanley': MORGAN_STANLEY_COMPANY_PREVIEW,
  atlassian: ATLASSIAN_COMPANY_PREVIEW,
  oracle: ORACLE_COMPANY_PREVIEW,
  salesforce: SALESFORCE_COMPANY_PREVIEW,
};

export type AuthoredCompanyPreviewRegistry = Readonly<Record<string, AuthoredCompanyPreview>>;

/** Injectable so specs can provide a fixture registry without touching the real content modules. */
export const AUTHORED_COMPANY_PREVIEWS_TOKEN = new InjectionToken<AuthoredCompanyPreviewRegistry>(
  'AUTHORED_COMPANY_PREVIEWS',
  { providedIn: 'root', factory: () => AUTHORED_COMPANY_PREVIEWS },
);
