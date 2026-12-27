import { Injectable } from '@angular/core';

export type GuestSaveKind = 'coding' | 'debug' | 'trivia' | 'tradeoff-battle';

export type GuestSave = {
  kind: GuestSaveKind;
  itemId: string;
  /** The option a guest chose in a trade-off battle: a new account's record does not have it. */
  selectedOptionId?: string;
  askedAt: number;
};

const STORAGE_KEY = 'fa:guest-save:v1';
/** Room for a sign-up form or a provider's page, and still the same visit. */
const MAX_AGE_MS = 30 * 60_000;

/**
 * The one result a guest asked to save. After a pass the page says that an account saves it, so a guest who then
 * chooses to sign up or in leaves a note in this tab. Back on that item with an account, its page takes the note and
 * sends the normal completion. Nothing else a guest did is carried over: docs/question-governance.md, "Guest solve
 * policy".
 */
@Injectable({ providedIn: 'root' })
export class GuestSaveService {
  remember(kind: GuestSaveKind, itemId: string, selectedOptionId?: string): void {
    try {
      const note: GuestSave = { kind, itemId, selectedOptionId, askedAt: Date.now() };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(note));
    } catch {
      // Without session storage the prompt still leads to an account; the item then has to be passed again.
    }
  }

  /** The note for this item, once: taking it removes it. A note for another item stays until it is too old. */
  take(kind: GuestSaveKind, itemId: string): GuestSave | null {
    try {
      const note = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as GuestSave | null;
      if (!note) return null;
      const age = Date.now() - note.askedAt;
      const fresh = age >= 0 && age <= MAX_AGE_MS;
      if (fresh && (note.kind !== kind || note.itemId !== itemId)) return null;
      sessionStorage.removeItem(STORAGE_KEY);
      return fresh ? note : null;
    } catch {
      return null;
    }
  }
}
