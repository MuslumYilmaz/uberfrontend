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

  it('drops the link for the prep lists and newsletters behind the Rippling and DoorDash guides, not for other newsletters', () => {
    expect(isUnlinkedSourceUrl('https://www.frontendinterviewhandbook.com/companies/doordash-front-end-interview-questions#interview-process')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.fastprep.io/experience/x')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://devtools.tech/questions/x')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://devtoolstech.substack.com/p/x')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://learnersbucket.substack.com/p/x')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://roundz.substack.com/p/x')).toBeFalse();
  });

  it('drops the link for the LinkedIn address that stands for an unnamed post, and keeps the posts themselves linked', () => {
    expect(isUnlinkedSourceUrl('https://www.linkedin.com/feed/')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.linkedin.com/posts/x-activity-1')).toBeFalse();
  });

  it('drops the link for Glassdoor reviews and keeps GitHub linked outside the take-home repos listed by path', () => {
    expect(isUnlinkedSourceUrl('https://www.glassdoor.com/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.co.in/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.co.nz/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.ca/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.co.uk/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.com.au/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.com.br/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.com.mx/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.de/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.es/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.fr/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.it/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.nl/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.sg/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.glassdoor.ie/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.interviewexperiences.in/Interview/x.htm')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.theworker.co.il/company/interviews/x')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://interview.tw/i/x')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://github.com/HarryXiong24/tesla-energy-service-demo-project')).toBeFalse();
    for (const repo of [
      'AminaHaque27/visa-ui-gen', 'Evan-Varan/Visa_DesignSystemEngineering_TakeHomeAssignment', 'Harrison-Lara/visa-interview', 'JWest2323/library-app',
      'Hombre2014/autocomplete', 'kylengn/deel-frontend-test', 'RaphaelGuimaraes/deel-take-home', 'syntaxPriest/deel_frontend_test',
    ]) {
      expect(isUnlinkedSourceUrl(`https://github.com/${repo}`)).withContext(repo).toBeTrue();
    }
  });

  it('drops the link for one listed forum thread and keeps the rest of that forum linked', () => {
    expect(isUnlinkedSourceUrl('https://www.teamblind.com/post/can-anyone-share-there-interview-experience-of-frontend-software-engineer-1-role-for-rippling-ne6bxbft')).toBeTrue();
    expect(isUnlinkedSourceUrl('https://www.teamblind.com/post/doordash-front-end-onsite-interview-fkhr3pkb')).toBeFalse();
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
