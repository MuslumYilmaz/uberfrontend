import {
  COMPANY_PRACTICE_DISCLAIMER,
  PUBLIC_EDITORIAL_BYLINE,
  PUBLIC_EDITORIAL_FACTS,
  PUBLIC_EDITORIAL_WORKFLOW_DESCRIPTION,
  publicEditorialAuthorSchema,
  publicEditorialEditorSchema,
} from './public-editorial-facts';

describe('public editorial facts', () => {
  it('exposes one neutral organization attribution, the maintainer behind it and the actual review workflow', () => {
    expect(PUBLIC_EDITORIAL_FACTS).toEqual({
      author: {
        name: 'FrontendAtlas Editorial',
        schemaType: 'Organization',
      },
      maintainer: {
        name: 'Müslüm Yılmaz',
        title: 'senior frontend engineer',
        url: 'https://github.com/MuslumYilmaz',
        schemaType: 'Person',
      },
      descriptor: 'Built and maintained as an independent frontend interview-prep project',
      workflow: [
        'Runnable examples',
        'Regression tests',
        'Official-source checks where relevant',
        'Correction reports',
        'Dated updates',
      ],
    });
    expect(PUBLIC_EDITORIAL_BYLINE).toBe('FrontendAtlas · maintained by Müslüm Yılmaz');
    expect(publicEditorialAuthorSchema()).toEqual({
      '@type': 'Organization',
      name: 'FrontendAtlas Editorial',
    });
    // The maintainer edits; the organization stays the author, so no page claims a person wrote all of it.
    expect(publicEditorialEditorSchema()).toEqual({
      '@type': 'Person',
      name: 'Müslüm Yılmaz',
      jobTitle: 'Senior frontend engineer',
      url: 'https://github.com/MuslumYilmaz',
    });
    expect(PUBLIC_EDITORIAL_WORKFLOW_DESCRIPTION).toBe(
      'Content checks use runnable examples, regression tests, official-source checks where relevant, correction reports, and dated updates.',
    );
    expect(COMPANY_PRACTICE_DISCLAIMER).toBe(
      'Editorial practice groupings, not verified official interview questions or endorsements.',
    );
  });
});
