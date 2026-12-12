import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { ASSET_READER } from './asset-reader';
import { TradeoffBattleService } from './tradeoff-battle.service';

const SCENARIO_ID = 'context-vs-zustand-vs-redux';

function scenarioPayload(meta: Record<string, unknown>): Record<string, unknown> {
  return {
    meta: {
      id: SCENARIO_ID,
      title: 'Context vs Zustand vs Redux for a growing React dashboard',
      tech: 'react',
      difficulty: 'intermediate',
      summary: 'Choose state ownership from update frequency and product complexity.',
      tags: ['react', 'state-management'],
      access: 'free',
      estimatedMinutes: 14,
      updatedAt: '2026-03-21',
      ...meta,
    },
    scenario: 'A dashboard needs shared state.',
    prompt: 'Choose the best state-management approach.',
    options: [
      { id: 'zustand', label: 'Zustand', summary: 'A small external store.', whenItWins: [], watchOutFor: [] },
    ],
    decisionMatrix: [],
    evaluationDimensions: [
      { id: 'scope', title: 'State scope', description: 'How broadly the state is shared.' },
    ],
    strongAnswer: {
      title: 'Choose based on constraints',
      summary: 'State scope determines the choice.',
      reasoning: ['Start from update frequency.'],
    },
  };
}

describe('TradeoffBattleService', () => {
  function setup(payload: unknown): TradeoffBattleService {
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: ASSET_READER, useValue: { readJson: () => of(payload) } },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    });
    return TestBed.inject(TradeoffBattleService);
  }

  it('keeps the explicit seo title and description of a scenario, trimmed', async () => {
    const service = setup(scenarioPayload({
      seo: {
        title: '  Zustand vs Redux Toolkit vs Context API: React Tradeoff Question ',
        description: 'Zustand, Redux Toolkit or Context + useReducer for a React dashboard? Decision matrix and a defensible answer.',
      },
    }));

    const scenario = await firstValueFrom(service.loadScenario(SCENARIO_ID, { transferState: false }));

    expect(scenario?.meta.seo).toEqual({
      title: 'Zustand vs Redux Toolkit vs Context API: React Tradeoff Question',
      description: 'Zustand, Redux Toolkit or Context + useReducer for a React dashboard? Decision matrix and a defensible answer.',
    });
    expect(scenario?.meta.title).toBe('Context vs Zustand vs Redux for a growing React dashboard');
  });

  it('leaves seo out when the scenario meta has none', async () => {
    const service = setup(scenarioPayload({}));

    const scenario = await firstValueFrom(service.loadScenario(SCENARIO_ID, { transferState: false }));

    expect(scenario).not.toBeNull();
    expect(Object.keys(scenario!.meta)).not.toContain('seo');
  });

  it('drops seo values that are blank or not strings', async () => {
    const service = setup(scenarioPayload({ seo: { title: '   ', description: 42 } }));

    const scenario = await firstValueFrom(service.loadScenario(SCENARIO_ID, { transferState: false }));

    expect(scenario).not.toBeNull();
    expect(Object.keys(scenario!.meta)).not.toContain('seo');
  });

  it('keeps a partial seo block on index entries', async () => {
    const service = setup([
      { id: 'a', title: 'A', seo: { title: 'A title' } },
      { id: 'b', title: 'B' },
    ]);

    const list = await firstValueFrom(service.loadIndex({ transferState: false }));

    expect(list.map((item) => item.seo)).toEqual([{ title: 'A title' }, undefined]);
  });
});
