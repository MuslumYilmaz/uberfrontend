import { formatReportMonth, formatReportRange, joinNames, normalizeTaskEvidence, normalizeTaskEvidenceIndex, numberWord, taskEvidenceKey } from './task-evidence.util';

describe('task-evidence.util', () => {
  const report = { label: 'Blind: thread', url: 'https://www.teamblind.com/post/x', publisher: 'Blind', date: '2020-12', note: 'A note.' };

  it('keeps a well-formed record and drops what the page cannot use', () => {
    const evidence = normalizeTaskEvidence({
      checks: { count: 4, first: ' first check ' },
      approaches: ['One', '', 2],
      companies: [
        { slug: 'Google', reports: [report, { label: 'no link', url: 'http://plain.example/', publisher: 'X', date: '2020-01' }, { label: 'bad date', url: 'https://ok.example/', date: 'Dec 2020' }], round: 'Onsite', followUp: { id: 'f', title: 'Follow up' }, set: { total: 35 } },
        { slug: 'not a slug!', reports: [] },
        { slug: 'apple', reports: 'none', set: { total: 0 }, followUp: { id: 'x' } },
      ],
      reportCount: 1,
      range: { from: '2019-07', to: '2020-12' },
    });
    expect(evidence).toEqual({
      checks: { count: 4, first: 'first check' },
      approaches: ['One'],
      companies: [
        { slug: 'google', reports: [report], round: 'Onsite', followUp: { id: 'f', title: 'Follow up' }, set: { total: 35 } },
        { slug: 'apple', reports: [] },
      ],
      reportCount: 1,
      range: { from: '2019-07', to: '2020-12' },
    });
  });

  it('counts the reports itself when the file gives no count, and keeps a Premium record that names no company', () => {
    const evidence = normalizeTaskEvidence({ companies: [{ slug: 'google', reports: [report, { ...report, url: 'https://other.example/' }] }, { slug: 'meta', reports: [report] }] });
    expect(evidence?.reportCount).toBe(2);
    expect('range' in (evidence ?? {})).toBeFalse();
    expect(normalizeTaskEvidence({ companies: [], approaches: ['Recursive walk'] })).toEqual({ approaches: ['Recursive walk'], companies: [], reportCount: 0 });
    expect(normalizeTaskEvidence({ reportCount: 2 })).toBeNull();
    expect(normalizeTaskEvidence(null)).toBeNull();
  });

  it('keys the index by tech/id and degrades a broken file to an empty index', () => {
    expect(taskEvidenceKey(' JavaScript ', 'js-debounce')).toBe('javascript/js-debounce');
    const index = normalizeTaskEvidenceIndex({ tasks: { 'javascript/js-debounce': { companies: [{ slug: 'google', reports: [] }], reportCount: 0 }, 'javascript/js-x': { companies: [] }, 'javascript/js-broken': { reportCount: 1 } } });
    expect(Object.keys(index.tasks)).toEqual(['javascript/js-debounce', 'javascript/js-x']);
    expect(normalizeTaskEvidenceIndex('nonsense')).toEqual({ schemaVersion: 1, tasks: {} });
    expect(normalizeTaskEvidenceIndex({ tasks: null })).toEqual({ schemaVersion: 1, tasks: {} });
  });

  it('formats months, ranges, number words and name lists as the strip reads them', () => {
    expect(formatReportMonth('2024-11')).toBe('Nov 2024');
    expect(formatReportMonth('2024-11-03')).toBe('Nov 2024');
    expect(formatReportMonth('2024-13')).toBe('');
    expect(formatReportMonth(undefined)).toBe('');
    expect(formatReportRange({ from: '2019-07', to: '2026-05' })).toBe('2019 to May 2026');
    expect(formatReportRange({ from: '2024-07', to: '2024-11' })).toBe('Jul to Nov 2024');
    expect(formatReportRange({ from: '2024-11', to: '2024-11' })).toBe('Nov 2024');
    expect(formatReportRange(null)).toBe('');
    expect(numberWord(4)).toBe('four');
    expect(numberWord(11)).toBe('11');
    expect(joinNames([])).toBe('');
    expect(joinNames(['Google'])).toBe('Google');
    expect(joinNames(['Google', 'Meta'])).toBe('Google and Meta');
    expect(joinNames(['Google', 'Meta', 'Waymo'])).toBe('Google, Meta and Waymo');
  });
});
