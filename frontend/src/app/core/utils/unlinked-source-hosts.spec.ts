import { isUnlinkedSourceUrl } from './unlinked-source-hosts';
import { neutralizeUnlinkedSource } from './unlinked-source-names';
import { buildQuestionSourceCitations } from './question-source-citations';
import { normalizeQuestionSources } from './question-sources.util';

describe('isUnlinkedSourceUrl', () => {
  it('drops the link for competing prep sites, their subdomains and the Code360 section only', () => {
    expect(isUnlinkedSourceUrl('https://frontendlead.com/discuss/t/meta-onsite/3563')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.geeksforgeeks.org/interview-experiences/x/')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.aced.io/experiences/x')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.naukri.com/code360/interview-experiences/walmart/x')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.naukri.com/campus/career-guidance/x')).toBeFalse();
  });

  it('keeps links to other publishers and tolerates missing or malformed URLs', () => {
    expect(isUnlinkedSourceUrl('https://www.jointaro.com/interviews/companies/meta/experiences/x/')).toBeFalse();
    expect(isUnlinkedSourceUrl('https://leetcode.com/discuss/post/123/')).toBeFalse();
    expect(isUnlinkedSourceUrl('https://notfrontendlead.com/x')).toBeFalse();
    expect(isUnlinkedSourceUrl('')).toBeFalse();
    expect(isUnlinkedSourceUrl('not a url')).toBeFalse();
    expect(isUnlinkedSourceUrl(undefined)).toBeFalse();
  });
});

describe('buildQuestionSourceCitations', () => {
  it('leaves a competing prep site out of the schema.org citations and keeps the other reports', () => {
    const citations = buildQuestionSourceCitations([
      { label: 'Candidate: Meta frontend screen', url: 'https://frontendlead.com/discuss/t/meta-frontend-screen/1', publisher: 'Candidate', date: '2025-08' },
      { label: 'Taro: Meta frontend loop', url: 'https://www.jointaro.com/interviews/companies/meta/experiences/x/', publisher: 'Taro', date: '2025-07' },
    ]);
    expect(citations.map((citation) => citation['url'])).toEqual(['https://www.jointaro.com/interviews/companies/meta/experiences/x/']);
  });
});

describe('neutralizeUnlinkedSource', () => {
  it('replaces a prep site name with Candidate and keeps the title, date and URL', () => {
    const [source] = normalizeQuestionSources([
      { label: 'PracHub: Waymo senior frontend loop', url: 'https://prachub.com/waymo', publisher: 'PracHub', date: '2026-05' },
    ]).map(neutralizeUnlinkedSource);
    expect(source).toEqual({ label: 'Candidate: Waymo senior frontend loop', url: 'https://prachub.com/waymo', publisher: 'Candidate', date: '2026-05' });
    expect(neutralizeUnlinkedSource({ label: 'Nowcoder', url: 'https://www.nowcoder.com/discuss/1', publisher: 'Nowcoder' }))
      .toEqual({ label: 'Candidate account', url: 'https://www.nowcoder.com/discuss/1', publisher: 'Candidate' });
  });

  it('leaves a linked source exactly as given', () => {
    const taro = { label: 'Taro: Meta frontend loop', url: 'https://www.jointaro.com/interviews/x/', publisher: 'Taro', date: '2025-07' };
    expect(neutralizeUnlinkedSource(taro)).toBe(taro);
  });
});
