import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { keepWithHistoryEntry } from './history-entry.util';

@Component({ standalone: true, template: '{{ level() }}' })
class ListComponent {
  readonly level = signal<string>('all');

  constructor() {
    keepWithHistoryEntry('listFilters', () => ({ level: this.level() }), (saved) => {
      if (saved.level === 'all' || saved.level === 'senior') this.level.set(saved.level);
    });
  }
}

describe('keepWithHistoryEntry', () => {
  let before: unknown;

  /** Opens the list on the current history entry. */
  function visit(): ListComponent {
    const fixture = TestBed.createComponent(ListComponent);
    fixture.autoDetectChanges();
    TestBed.tick();
    return fixture.componentInstance;
  }

  beforeEach(() => { before = history.state; });
  afterEach(() => history.replaceState(before, ''));

  it('brings the state back with the entry, next to what the router keeps there', () => {
    history.replaceState({ navigationId: 7, 'ɵrouterPageId': 2 }, '');
    visit().level.set('senior');
    TestBed.tick();

    expect(history.state).toEqual({ navigationId: 7, 'ɵrouterPageId': 2, listFilters: { level: 'senior' } });
    expect(visit().level()).toBe('senior');
  });

  it('starts a new visit without it', () => {
    history.replaceState({ navigationId: 8 }, '');

    expect(visit().level()).toBe('all');
    expect(history.state).toEqual({ navigationId: 8 });
  });

  it('leaves an entry alone that the router did not make', () => {
    history.replaceState({ listFilters: { level: 'senior' } }, '');
    const list = visit();
    expect(list.level()).toBe('all');

    list.level.set('senior');
    TestBed.tick();
    expect(history.state).toEqual({ listFilters: { level: 'senior' } });
  });

  it('leaves the check of a saved value to the page', () => {
    history.replaceState({ navigationId: 9, listFilters: { level: 'a level of an older version' } }, '');

    expect(visit().level()).toBe('all');
  });
});
