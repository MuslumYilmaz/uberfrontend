import { Type } from '@angular/core';
import { ResolveFn } from '@angular/router';

import type { GuideEntry } from '../../shared/guides/guide.registry';
import { startPage } from '../utils/start-page.util';

export type GuideDetailResolved = {
  slug: string;
  entry: GuideEntry;
  component: Type<unknown>;
};

const PREP_PATH_RX = /-prep-path$/;

async function resolveGuide(
  slug: string,
  registry: GuideEntry[],
): Promise<GuideDetailResolved | null> {
  if (!slug) return null;
  const entry = registry.find((item) => item.slug === slug);
  if (!entry) return null;

  // An article that does not arrive fails the navigation. Null would send the reader of a guide that exists to /404.
  const component = (await entry.load()) as Type<unknown>;
  return { slug, entry, component };
}

export const playbookGuideDetailResolver: ResolveFn<GuideDetailResolved | null> = (route) => {
  return resolvePlaybookGuide(route);
};

async function resolvePlaybookGuide(route: Parameters<ResolveFn<GuideDetailResolved | null>>[0]) {
  const slug = String(route.paramMap.get('slug') || '').trim();
  const frameworkOnly = route.data?.['frameworkOnly'] === true;
  startPage(route);
  const { PLAYBOOK } = await import('../../shared/guides/guide.registry');
  const registry = frameworkOnly
    ? PLAYBOOK.filter((entry) => PREP_PATH_RX.test(entry.slug))
    : PLAYBOOK;
  return resolveGuide(slug, registry);
}

export const systemGuideDetailResolver: ResolveFn<GuideDetailResolved | null> = (route) => {
  return resolveSystemGuide(route);
};

async function resolveSystemGuide(route: Parameters<ResolveFn<GuideDetailResolved | null>>[0]) {
  const slug = String(route.paramMap.get('slug') || '').trim();
  startPage(route);
  const { SYSTEM } = await import('../../shared/guides/guide.registry');
  return resolveGuide(slug, SYSTEM);
}

export const behavioralGuideDetailResolver: ResolveFn<GuideDetailResolved | null> = (route) => {
  return resolveBehavioralGuide(route);
};

async function resolveBehavioralGuide(route: Parameters<ResolveFn<GuideDetailResolved | null>>[0]) {
  const slug = String(route.paramMap.get('slug') || '').trim();
  startPage(route);
  const { BEHAVIORAL } = await import('../../shared/guides/guide.registry');
  return resolveGuide(slug, BEHAVIORAL);
}
