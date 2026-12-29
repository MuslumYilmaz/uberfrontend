import { expect, type Page } from '@playwright/test';

export const JS_QUESTION = {
  tech: 'javascript',
  id: 'js-number-clamp',
  title: 'Clamp',
} as const;

export const WEB_QUESTION = {
  tech: 'html',
  id: 'html-basic-structure',
  title: 'Warm-Up: Basic Structure',
} as const;

type Box = { x: number; y: number; width: number; height: number } | null;

/** Whether two on-page boxes share any area; an element that is not rendered overlaps nothing. */
export function boxesOverlap(a: Box, b: Box): boolean {
  if (!a || !b) return false;
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** Answers with these questions in place of a bank, in the files the browser reads: the list and one per question. */
export async function serveQuestions(
  page: Page,
  tech: string,
  kind: string,
  questions: Array<{ id: string; [field: string]: unknown }>,
) {
  const serve = (file: string, body: unknown) => page.route(`**/questions/${tech}/${file}.json*`, (route) =>
    route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) }));
  await serve(`${kind}.list`, questions);
  for (const question of questions) await serve(`${kind}/${question.id}`, question);
}

export async function waitForMonacoModel(page: Page, modelKeyPart: string) {
  await page.waitForFunction((needle: string) => {
    const monaco = (window as any).monaco;
    const models = monaco?.editor?.getModels?.() || [];
    return models.some((m: any) => (m?.uri?.toString?.() || '').includes(needle));
  }, modelKeyPart);
}

export async function setMonacoModelValue(page: Page, modelKeyPart: string, value: string) {
  await waitForMonacoModel(page, modelKeyPart);
  await page.evaluate(({ needle, value }: { needle: string; value: string }) => {
    const monaco = (window as any).monaco;
    const models = monaco?.editor?.getModels?.() || [];
    const model = models.find((x: any) => (x?.uri?.toString?.() || '').includes(needle));
    if (!model?.setValue) throw new Error(`Monaco model not found: ${needle}`);
    model.setValue(value);
  }, { needle: modelKeyPart, value });
}

export async function getMonacoModelValue(page: Page, modelKeyPart: string): Promise<string> {
  await waitForMonacoModel(page, modelKeyPart);
  return page.evaluate((needle: string) => {
    const monaco = (window as any).monaco;
    const models = monaco?.editor?.getModels?.() || [];
    const model = models.find((x: any) => (x?.uri?.toString?.() || '').includes(needle));
    return model?.getValue?.() || '';
  }, modelKeyPart);
}

/**
 * Writes one record into a localForage-shaped IndexedDB store before the app
 * opens it. Call it from a static page on the app origin (for example
 * /robots.txt): drafts live in IndexedDB only, so a test that needs a
 * pre-existing draft seeds it here rather than through localStorage.
 */
export async function seedIndexedDbRecord(
  page: Page,
  opts: { dbName: string; storeName: string; key: string; value: string }
) {
  await page.evaluate(async ({ dbName, storeName, key, value }) => {
    const open = (version?: number) => new Promise<IDBDatabase>((resolve, reject) => {
      const req = version ? indexedDB.open(dbName, version) : indexedDB.open(dbName);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(storeName)) req.result.createObjectStore(storeName);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error(`IndexedDB open blocked: ${dbName}`));
    });

    let db = await open();
    if (!db.objectStoreNames.contains(storeName)) {
      const nextVersion = db.version + 1;
      db.close();
      db = await open(nextVersion);
    }
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }, opts);
}

export async function waitForIndexedDbContains(
  page: Page,
  opts: { dbName: string; storeName: string; key: string; substring: string }
) {
  await expect.poll(
    () => page.evaluate(async ({ dbName, storeName, key, substring }) => {
      try {
        const openReq = indexedDB.open(dbName);
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          openReq.onsuccess = () => resolve(openReq.result);
          openReq.onerror = () => reject(openReq.error);
        });

        try {
          let raw: unknown = null;
          try {
            const tx = db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const getReq = store.get(key);
            raw = await new Promise<unknown>((resolve) => {
              getReq.onsuccess = () => resolve(getReq.result);
              getReq.onerror = () => resolve(null);
            });
          } catch {
            return false;
          }
          return typeof raw === 'string' && raw.includes(substring);
        } finally {
          try { db.close(); } catch { /* ignore */ }
        }
      } catch {
        return false;
      }
    }, opts),
    { timeout: 15_000 },
  ).toBe(true);
}

export async function waitForIndexedDbNotContains(
  page: Page,
  opts: { dbName: string; storeName: string; key: string; substring: string }
) {
  await expect.poll(
    () => page.evaluate(async ({ dbName, storeName, key, substring }) => {
      try {
        const openReq = indexedDB.open(dbName);
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          openReq.onsuccess = () => resolve(openReq.result);
          openReq.onerror = () => reject(openReq.error);
        });

        try {
          let raw: unknown = null;
          try {
            const tx = db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const getReq = store.get(key);
            raw = await new Promise<unknown>((resolve) => {
              getReq.onsuccess = () => resolve(getReq.result);
              getReq.onerror = () => resolve(null);
            });
          } catch {
            return true;
          }
          return typeof raw !== 'string' || !raw.includes(substring);
        } finally {
          try { db.close(); } catch { /* ignore */ }
        }
      } catch {
        return true;
      }
    }, opts),
    { timeout: 15_000 },
  ).toBe(true);
}

export async function waitForIndexedDbKeyPrefixContains(
  page: Page,
  opts: { dbName: string; storeName: string; keyPrefix: string; substring: string }
) {
  await expect.poll(
    () => page.evaluate(async ({ dbName, storeName, keyPrefix, substring }) => {
      try {
        const openReq = indexedDB.open(dbName);
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          openReq.onsuccess = () => resolve(openReq.result);
          openReq.onerror = () => reject(openReq.error);
        });

        try {
          const tx = db.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);

          return await new Promise<boolean>((resolve) => {
            const req = store.openCursor();
            req.onsuccess = () => {
              const cursor = req.result;
              if (!cursor) return resolve(false);
              const k = String(cursor.key ?? '');
              if (k.startsWith(String(keyPrefix ?? ''))) {
                const v = cursor.value;
                if (typeof v === 'string' && v.includes(String(substring ?? ''))) {
                  return resolve(true);
                }
              }
              cursor.continue();
            };
            req.onerror = () => resolve(false);
          });
        } finally {
          try { db.close(); } catch { /* ignore */ }
        }
      } catch {
        return false;
      }
    }, opts),
    { timeout: 15_000 },
  ).toBe(true);
}

export async function waitForIndexedDbKeyPrefixNotContains(
  page: Page,
  opts: { dbName: string; storeName: string; keyPrefix: string; substring: string }
) {
  await expect.poll(
    () => page.evaluate(async ({ dbName, storeName, keyPrefix, substring }) => {
      try {
        const openReq = indexedDB.open(dbName);
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          openReq.onsuccess = () => resolve(openReq.result);
          openReq.onerror = () => reject(openReq.error);
        });

        try {
          const tx = db.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);

          return await new Promise<boolean>((resolve) => {
            const req = store.openCursor();
            req.onsuccess = () => {
              const cursor = req.result;
              if (!cursor) return resolve(true);
              const k = String(cursor.key ?? '');
              if (k.startsWith(String(keyPrefix ?? ''))) {
                const v = cursor.value;
                if (typeof v === 'string' && v.includes(String(substring ?? ''))) {
                  return resolve(false);
                }
              }
              cursor.continue();
            };
            req.onerror = () => resolve(true);
          });
        } finally {
          try { db.close(); } catch { /* ignore */ }
        }
      } catch {
        return true;
      }
    }, opts),
    { timeout: 15_000 },
  ).toBe(true);
}

export async function waitForIframeReady(page: Page, iframeTestId: string) {
  await page.getByTestId(iframeTestId).waitFor({ state: 'attached' });
  await page
    .frameLocator(`[data-testid="${iframeTestId}"]`)
    .locator('body')
    .waitFor({ state: 'attached' });
}
