'use strict';

const { CATEGORY_MAX_SCORES } = require('../services/tools/cv/constants');
const { buildCvContext } = require('../services/tools/cv/context');
const { scoreCvContext } = require('../services/tools/cv/engine');
const { createRules } = require('../services/tools/cv/rules');

const STRONG_CV = `
Jane Doe
jane.doe@example.com | +1 555-123-4567 | linkedin.com/in/janedoe

Summary
Senior frontend engineer focused on performance, accessibility, and maintainable architecture.

Experience
Senior Frontend Engineer | Acme Corp | Jan 2021 - Present
- Built Angular dashboard using RxJS observables and ngrx state management, reducing page load time by 42%.
- Optimized change detection with signals and lazy loading, improving web vitals for 1.2M monthly users.
- Implemented SSR rendering and accessibility audits, increasing conversion by 11%.
- Led testing strategy with unit tests and integration testing, cutting regression bugs by 38%.

Projects
- Designed a reusable component platform with performance budgets and CI/CD pipeline checks.

Skills
Angular, TypeScript, ngrx, RxJS, observables, change detection, signals, state management,
accessibility, SSR, testing, lazy loading, web vitals, performance

Education
BSc Computer Engineering, 2018
`.trim();

const WEAK_CV = `
frontend developer

about me
Responsible for frontend tasks.
Responsible for fixing bugs.
Responsible for ui updates.

- worked on website
- made pages
- did coding
`.trim();

function runReport(text, roleId = 'senior_frontend_angular') {
  const context = buildCvContext(text, { roleId });
  return scoreCvContext(context, createRules());
}

describe('cv-linter engine', () => {
  test('strong fixture scores higher than weak fixture', () => {
    const strong = runReport(STRONG_CV);
    const weak = runReport(WEAK_CV);

    expect(strong.scores.overall).toBeGreaterThan(weak.scores.overall);
    expect(strong.issues.some((issue) => issue.id === 'missing_email')).toBe(false);
    expect(weak.issues.some((issue) => issue.id === 'missing_email')).toBe(true);
    expect(weak.issues.some((issue) => issue.id === 'no_experience_section')).toBe(true);
  });

  test.each([
    ['Experience', 'Work History'],
    ['Experience', 'Relevant Experience'],
    ['Experience', 'PROFESSIONAL BACKGROUND:'],
    ['Experience', 'Software Engineering Experience'],
    ['Skills', 'Skills & Tools'],
    ['Skills', 'Key Skills'],
    ['Skills', 'Tools and Technologies'],
    ['Projects', 'Open-Source Contributions'],
    ['Education', 'Education & Certifications'],
    ['Summary', 'Professional Profile'],
  ])('a CV keeps its score when "%s" is called "%s"', (heading, other) => {
    const renamed = STRONG_CV.replace(`\n${heading}\n`, `\n${other}\n`);
    expect(renamed).not.toBe(STRONG_CV);
    expect(runReport(renamed).scores).toEqual(runReport(STRONG_CV).scores);
  });

  test.each([
    ['Key Skills:', '- Led testing'],
    ['Tools and Technologies:', 'Frontend Engineer | Globex'],
    ['Career Highlights', '- Led testing'],
  ])('"%s" inside a job is a label of that job, and the jobs after it still count', (label, before) => {
    const twoJobs = STRONG_CV.replace('\n\nProjects\n', `
Frontend Engineer | Globex | Mar 2018 - Dec 2020
- Migrated 60 screens to TypeScript, which reduced production errors by 25%.

Projects
`);
    const labeled = twoJobs.replace(before, `${label}\nTypeScript, Jest\n${before}`);
    expect(labeled).toContain(`${label}\n`);
    const jobBullets = (text) => buildCvContext(text, { roleId: 'senior_frontend_angular' }).experienceBulletCount;
    expect(jobBullets(twoJobs)).toBe(6);
    expect(jobBullets(labeled)).toBe(6);
    expect(runReport(labeled).scores.overall).toBeGreaterThanOrEqual(runReport(twoJobs).scores.overall);
  });

  test.each(['\u00a0', '\u2009', '\u202f'])('reads headings and phone numbers written with the space %j', (space) => {
    const typeset = STRONG_CV.replace('\nExperience\n', `\nWork${space}Experience\n`).replace('+1 555-123-4567', `+90${space}532${space}123${space}45${space}67`);
    expect(runReport(typeset).scores).toEqual(runReport(STRONG_CV).scores);
  });

  test('a line that only mentions a section is not its heading', () => {
    const { sectionDetection } = buildCvContext([
      'Work with designers and engineers', 'Skills: React, Vue', 'Software Engineering Internship',
      'Research and Development', 'Languages', 'Awards',
    ].join('\n'), { roleId: 'senior_frontend_react' });
    expect(Object.values(sectionDetection.explicitHeadings)).not.toContain(true);
  });

  test('phone numbers are found in the grouping of their country, dates and amounts are not phone numbers', () => {
    const hasPhone = (text) => buildCvContext(`Jane Doe\n${text}`, { roleId: 'senior_frontend_react' }).contact.hasPhone;
    const numbers = [
      '+90 532 123 45 67', '0(532) 123 45 67', '+44 7700 900123', '+91 98765 43210', '06 12 34 56 78', '612 345 678',
      '+48 600 700 800', '0412 345 678', '+49 (0) 151 234 567 89', '+45 12 34 56 78', '+1 (415) 555-2019', '555-1234',
      'Istanbul 34000 +90 532 123 45 67',
    ];
    expect(numbers.filter((text) => !hasPhone(text))).toEqual([]);

    const others = [
      '2019-2021', '2018 2019 2020', '2019/2020', '01.2019-03.2021', '1.1.2020-3.3.2021', '2020-01-15', '2019 - 2021',
      '1 500 000 users', '10,000,000 requests',
    ];
    expect(others.filter(hasPhone)).toEqual([]);
  });

  test('category scores are clamped to configured max bounds', () => {
    const report = runReport(WEAK_CV);
    for (const row of report.breakdown) {
      const max = CATEGORY_MAX_SCORES[row.id];
      expect(row.score).toBeGreaterThanOrEqual(0);
      expect(row.score).toBeLessThanOrEqual(max);
    }
    expect(report.scores.overall).toBeGreaterThanOrEqual(0);
    expect(report.scores.overall).toBeLessThanOrEqual(100);
  });

  test('keyword synonym matching is deterministic', () => {
    const synonymHeavy = `
Alex Roe
alex@example.com
linkedin.com/in/alexroe

Experience
- Built frontend pipeline checks and test automation for a shared platform.
- Improved state mgmt architecture for micro-frontend teams.

Skills
CI/CD, unit tests, state management, performance, accessibility
`.trim();

    const report = runReport(synonymHeavy, 'senior_frontend_general');
    const found = new Set(report.keywordCoverage.found);

    expect(found.has('ci/cd')).toBe(true);
    expect(found.has('testing')).toBe(true);
    expect(found.has('state management')).toBe(true);
  });
});
