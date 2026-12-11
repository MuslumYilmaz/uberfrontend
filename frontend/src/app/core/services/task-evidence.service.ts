import { HttpClient } from '@angular/common/http';
import { isPlatformServer } from '@angular/common';
import { Injectable, PLATFORM_ID, PendingTasks, TransferState, inject, makeStateKey } from '@angular/core';
import { Observable, defer, of } from 'rxjs';
import { catchError, finalize, map, shareReplay, tap } from 'rxjs/operators';
import type { TaskEvidence, TaskEvidenceIndex } from '../models/task-evidence.model';
import { emptyTaskEvidenceIndex, normalizeTaskEvidenceIndex, taskEvidenceKey } from '../utils/task-evidence.util';
import { ASSET_READER } from './asset-reader';
import { PracticeAssetResolverService } from './practice-asset-resolver.service';

const ASSET_PATH = 'questions/task-evidence.json';

/**
 * The company evidence behind a coding task, from the generated task-evidence.json. The server reads the file and
 * transfers only the task's own record, so the prerendered page carries one record and its hydration sees the same
 * data; a client-side navigation fetches the whole file once and keeps it for the session.
 *
 * The server read is a file promise that zone.js does not track, so it is registered as a pending task: without that,
 * prerender serializes the page before the record arrives and the lock page ships its loading skeleton.
 */
@Injectable({ providedIn: 'root' })
export class TaskEvidenceService {
  private readonly http = inject(HttpClient);
  private readonly transferState = inject(TransferState);
  private readonly assetReader = inject(ASSET_READER);
  private readonly assetResolver = inject(PracticeAssetResolverService);
  private readonly isServer = isPlatformServer(inject(PLATFORM_ID));
  private readonly pendingTasks = inject(PendingTasks);
  private index$: Observable<TaskEvidenceIndex> | null = null;

  /** The record of one coding task, or null when no company tags it. Never errors: a missing file is no evidence. */
  load(tech: string, id: string): Observable<TaskEvidence | null> {
    const key = makeStateKey<TaskEvidence | null>(`task-evidence:${taskEvidenceKey(tech, id)}`);
    if (!this.isServer && this.transferState.hasKey(key)) {
      const transferred = this.transferState.get(key, null);
      this.transferState.remove(key);
      return of(transferred);
    }
    return this.loadIndex().pipe(
      map((index) => index.tasks[taskEvidenceKey(tech, id)] ?? null),
      tap((evidence) => {
        if (this.isServer) this.transferState.set(key, evidence);
      }),
    );
  }

  private loadIndex(): Observable<TaskEvidenceIndex> {
    if (this.isServer) {
      return defer(() => {
        const done = this.pendingTasks.add();
        return this.assetReader.readJson(`assets/${ASSET_PATH}`).pipe(
          map((raw) => normalizeTaskEvidenceIndex(raw)),
          catchError(() => of(emptyTaskEvidenceIndex())),
          finalize(done),
        );
      });
    }
    if (!this.index$) {
      this.index$ = this.http.get<unknown>(this.assetResolver.getAssetUrl(ASSET_PATH)).pipe(
        map((raw) => normalizeTaskEvidenceIndex(raw)),
        catchError(() => {
          // A failed fetch is not cached, so the next task page tries again.
          this.index$ = null;
          return of(emptyTaskEvidenceIndex());
        }),
        shareReplay(1),
      );
    }
    return this.index$;
  }
}
