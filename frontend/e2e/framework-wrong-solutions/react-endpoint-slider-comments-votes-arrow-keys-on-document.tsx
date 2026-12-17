// Wrong (task 1): listens for the arrow keys on document, so they move the slider while focus is elsewhere on the page.
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import './App.css';

export interface Photo {
  id: string;
  caption: string;
  src: string;
}

export interface Comment {
  id: string;
  text: string;
  /** The votes of everyone else, as the server counts them. */
  score: number;
}

export type Scenario = 'normal' | 'slow' | 'fails-once' | 'empty';

/** How long autoplay shows each photo. Shortened for the preview; a real slider would wait about 3 seconds. */
export const AUTOPLAY_MS = 600;

function dish(plate: string, food: string, garnish: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><rect width="480" height="320" fill="#f4efe6"/><circle cx="240" cy="160" r="120" fill="${plate}"/><circle cx="240" cy="160" r="84" fill="${food}"/><circle cx="205" cy="135" r="16" fill="${garnish}"/><circle cx="270" cy="182" r="12" fill="${garnish}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const PHOTOS: Photo[] = [
  { id: 'p1', caption: 'Tomato soup with basil', src: dish('#ffffff', '#d9482b', '#3f8f3a') },
  { id: 'p2', caption: 'Green salad with seeds', src: dish('#e8eef2', '#7fb04a', '#e3c16f') },
  { id: 'p3', caption: 'Lemon pasta', src: dish('#ffffff', '#f2d16b', '#f7f1c4') },
  { id: 'p4', caption: 'Dumplings in a steamer', src: dish('#c99a5b', '#f3ead8', '#5e8c3a') },
  { id: 'p5', caption: 'Grilled corn', src: dish('#2f3437', '#f0b429', '#8a5a2b') },
  { id: 'p6', caption: 'Berry tart', src: dish('#ffffff', '#c98a4b', '#6b2d5c') },
];

/** Each photo's comments in posting order, oldest first. */
const COMMENTS: Record<string, Comment[]> = {
  p1: [
    { id: 'c1', text: 'The basil makes it.', score: 2 },
    { id: 'c2', text: 'Needs more pepper.', score: 0 },
  ],
  p2: [{ id: 'c3', text: 'Crunchy and fresh.', score: 1 }],
  p3: [],
  p4: [
    { id: 'c4', text: 'Best dumplings in town.', score: 3 },
    { id: 'c5', text: 'A bit too doughy.', score: 1 },
    { id: 'c6', text: 'Good with chili oil.', score: 3 },
    { id: 'c7', text: 'The steamer looks great.', score: 0 },
  ],
  p5: [{ id: 'c8', text: 'Smoky and sweet.', score: 1 }],
  p6: [],
};

/** Given: what the request log shows. Nothing in your code needs to read or write it. */
type Log = { lines: string[]; version: number; listeners: Set<() => void> };
const log: Log = { lines: [], version: 0, listeners: new Set() };
function logChanged() {
  log.version += 1;
  log.listeners.forEach((listener) => listener());
}

type Handler = (method: string, path: string, body: string) => Promise<Response>;

/**
 * Given: a fake server for one scenario. GET /api/photos takes 250 ms, a photo's comments 150 ms, and a POST 250 ms.
 * Slow makes the first photo's comments take 900 ms. Fails once answers the first GET /api/photos with a 500 and
 * an error body. Empty has no photos. A POST whose text contains "fail" is answered with a 500.
 */
function createPhotoServer(scenario: Scenario): Handler {
  const comments: Record<string, Comment[]> = Object.fromEntries(Object.entries(COMMENTS).map(([id, list]) => [id, list.map((comment) => ({ ...comment }))]));
  let photoCalls = 0;
  let saved = 0;
  const json = (status: number, body: unknown, ms: number) =>
    new Promise<Response>((resolve) => {
      window.setTimeout(() => resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })), ms);
    });
  return (method, path, body) => {
    log.lines = [...log.lines, `${method} ${path}`];
    logChanged();
    if (method === 'GET' && path === '/api/photos') {
      photoCalls += 1;
      if (scenario === 'fails-once' && photoCalls === 1) return json(500, { error: 'Server error' }, 250);
      return json(200, scenario === 'empty' ? [] : PHOTOS, 250);
    }
    const match = path.match(/^\/api\/photos\/([^/]+)\/comments$/);
    if (!match || !comments[match[1]]) return json(404, { error: 'Not found' }, 100);
    const id = match[1];
    if (method === 'GET') return json(200, comments[id], scenario === 'slow' && id === 'p1' ? 900 : 150);
    if (method === 'POST') {
      const text = String(JSON.parse(body || '{}').text ?? '').trim();
      if (!text || /fail/i.test(text)) return json(500, { error: 'Could not save' }, 250);
      saved += 1;
      const comment = { id: `srv-${saved}`, text, score: 0 };
      comments[id] = [...comments[id], comment];
      return json(201, comment, 250);
    }
    return json(405, { error: 'Method not allowed' }, 100);
  };
}

let server = createPhotoServer('normal');
function switchServer(scenario: Scenario) {
  server = createPhotoServer(scenario);
  log.lines = [];
  logChanged();
}

/** Given: fetch answers /api/ paths from the fake server. The preview has no network, so any other URL fails. */
window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const path = url.startsWith(window.location.origin) ? url.slice(window.location.origin.length) : url;
  if (!path.startsWith('/api/')) return Promise.reject(new TypeError(`No network in this preview: ${url}`));
  return server((init?.method ?? 'GET').toUpperCase(), path, typeof init?.body === 'string' ? init.body : '');
};

/** Given helper: GETs a path and resolves with its JSON body. */
export function getJson<T>(path: string): Promise<T> {
  return fetch(path).then((response) => {
    if (!response.ok) throw new Error(`GET ${path} failed with ${response.status}`);
    return response.json();
  });
}

const subscribe = (listener: () => void) => {
  log.listeners.add(listener);
  return () => {
    log.listeners.delete(listener);
  };
};
const readVersion = () => log.version;

type LoadStatus = 'loading' | 'ready' | 'failed';
type Reaction = 'like' | 'dislike';
type ShownComment = Comment & { pending?: true };

const REACTIONS_KEY = 'photo-reactions';

function readReactions(): Record<string, Reaction> {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(REACTIONS_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, Reaction>) : {};
  } catch {
    return {};
  }
}

/** Highest score first; equal scores keep posting order. */
function rank(comments: ShownComment[], votes: Record<string, 1 | -1>) {
  return comments
    .map((comment, order) => ({ comment, order, score: comment.score + (votes[comment.id] ?? 0) }))
    .sort((a, b) => b.score - a.score || a.order - b.order);
}

export function PhotoSlider() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [index, setIndex] = useState(0);
  const [comments, setComments] = useState<Record<string, ShownComment[]>>({});
  const requested = useRef(new Set<string>());
  const [draft, setDraft] = useState('');
  const [postError, setPostError] = useState<string | null>(null);
  const nextTemp = useRef(1);
  const [votes, setVotes] = useState<Record<string, 1 | -1>>({});
  const [topOnly, setTopOnly] = useState(false);
  const [reactions, setReactions] = useState<Record<string, Reaction>>(readReactions);
  const [playing, setPlaying] = useState(false);
  const [typing, setTyping] = useState(false);

  // Part 1: the photo list, and again after Retry.
  useEffect(() => {
    let current = true;
    getJson<Photo[]>('/api/photos').then(
      (list) => {
        if (!current) return;
        setPhotos(list);
        setIndex(0);
        setStatus('ready');
      },
      () => {
        if (current) setStatus('failed');
      },
    );
    return () => {
      current = false;
    };
  }, [attempt]);

  const last = photos.length - 1;
  const photo = status === 'ready' ? photos[index] : undefined;
  const photoId = photo?.id;

  // Part 2: a photo's comments load the first time it shows and are kept by photo id, so a late answer lands under
  // its own photo and coming back needs no request.
  useEffect(() => {
    if (!photoId || requested.current.has(photoId)) return;
    requested.current.add(photoId);
    getJson<Comment[]>(`/api/photos/${photoId}/comments`).then(
      (list) => setComments((all) => ({ ...all, [photoId]: [...list, ...(all[photoId] ?? [])] })),
      () => requested.current.delete(photoId),
    );
  }, [photoId]);

  // Part 4: autoplay moves on one photo at a time, waits while the comment box has focus, and stops on the last one.
  useEffect(() => {
    if (!playing || typing || index >= last) return undefined;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 >= last) setPlaying(false);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [playing, typing, index, last]);

  const go = (to: number) => setIndex(Math.max(0, Math.min(last, to)));

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(index - 1);
    }
  };

  useEffect(() => {
    const onDocumentKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(index + 1);
      else if (event.key === 'ArrowLeft') go(index - 1);
    };
    document.addEventListener('keydown', onDocumentKey);
    return () => document.removeEventListener('keydown', onDocumentKey);
  });

  const retry = () => {
    setStatus('loading');
    setAttempt((count) => count + 1);
  };

  const react = (id: string, choice: Reaction) => {
    const next = { ...reactions };
    if (next[id] === choice) delete next[id];
    else next[id] = choice;
    setReactions(next);
    window.localStorage.setItem(REACTIONS_KEY, JSON.stringify(next));
  };

  const vote = (id: string, value: 1 | -1) => setVotes((all) => ({ ...all, [id]: value }));

  const post = (event: React.FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!photoId || !text) return;
    const target = photoId;
    const tempId = `tmp-${nextTemp.current}`;
    nextTemp.current += 1;
    setDraft('');
    setPostError(null);
    setComments((all) => ({ ...all, [target]: [...(all[target] ?? []), { id: tempId, text, score: 0, pending: true }] }));
    fetch(`/api/photos/${target}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
      .then((response) => {
        if (!response.ok) throw new Error(`POST failed with ${response.status}`);
        return response.json() as Promise<Comment>;
      })
      .then(
        (saved) => setComments((all) => ({ ...all, [target]: (all[target] ?? []).map((comment) => (comment.id === tempId ? saved : comment)) })),
        () => {
          setComments((all) => ({ ...all, [target]: (all[target] ?? []).filter((comment) => comment.id !== tempId) }));
          setPostError('Could not post.');
        },
      );
  };

  if (status === 'loading') {
    return (
      <section className="photo-slider">
        <p className="loading" role="status">
          Loading photos…
        </p>
      </section>
    );
  }
  if (status === 'failed') {
    return (
      <section className="photo-slider">
        <div className="load-failed" role="alert">
          <p className="error">Could not load photos.</p>
          <button type="button" className="retry" onClick={retry}>
            Retry
          </button>
        </div>
      </section>
    );
  }
  if (!photo) {
    return (
      <section className="photo-slider">
        <p className="empty">No photos yet.</p>
      </section>
    );
  }

  const list = comments[photo.id];
  const ranked = list ? rank(list, votes) : [];
  const shown = topOnly ? ranked.slice(0, 3) : ranked;
  const reaction = reactions[photo.id];

  return (
    <section className="photo-slider">
      <div className="slider" role="group" aria-roledescription="carousel" aria-label="Dish photos" tabIndex={0}>
        <img className="slide-image" src={photo.src} alt={photo.caption} width={480} height={320} />
        <p className="slide-caption">{photo.caption}</p>
        <div className="slide-controls">
          <button type="button" className="prev" onClick={() => go(index - 1)} disabled={index === 0}>
            Previous
          </button>
          <p className="slide-counter" aria-live="polite">
            Photo {index + 1} of {photos.length}
          </p>
          <button type="button" className="next" onClick={() => go(index + 1)} disabled={index === last}>
            Next
          </button>
          <button type="button" className="autoplay" onClick={() => setPlaying((on) => !on && index < last)}>
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
        <div className="reactions">
          <button type="button" className="like" aria-pressed={reaction === 'like'} onClick={() => react(photo.id, 'like')}>
            Like
          </button>
          <button type="button" className="dislike" aria-pressed={reaction === 'dislike'} onClick={() => react(photo.id, 'dislike')}>
            Dislike
          </button>
        </div>
      </div>
      <section className="comments" aria-label="Comments">
        <div className="comments-header">
          <h2>Comments</h2>
          <label className="top-label">
            <input type="checkbox" className="top-only" checked={topOnly} onChange={(event) => setTopOnly(event.target.checked)} />
            Top 3 only
          </label>
        </div>
        {!list && <p className="comments-loading">Loading comments…</p>}
        {list && list.length === 0 && <p className="no-comments">No comments yet.</p>}
        <ul className="comment-list">
          {shown.map(({ comment, score }) => (
            <li key={comment.id} className={comment.pending ? 'comment pending' : 'comment'}>
              <span className="comment-text">{comment.text}</span>
              <span className="comment-score">{score}</span>
              <button type="button" className="vote-up" aria-label="Vote up" aria-pressed={votes[comment.id] === 1} onClick={() => vote(comment.id, 1)}>
                ▲
              </button>
              <button type="button" className="vote-down" aria-label="Vote down" aria-pressed={votes[comment.id] === -1} onClick={() => vote(comment.id, -1)}>
                ▼
              </button>
            </li>
          ))}
        </ul>
        {postError && (
          <p className="post-error" role="alert">
            {postError}
          </p>
        )}
        <form className="comment-form" onSubmit={post}>
          <input
            className="comment-input"
            aria-label="Add a comment"
            placeholder="Add a comment"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onFocus={() => setTyping(true)}
            onBlur={() => setTyping(false)}
          />
          <button type="submit" className="post">
            Post
          </button>
        </form>
      </section>
    </section>
  );
}

const SCENARIOS: Array<[Scenario, string]> = [
  ['normal', 'Normal'],
  ['slow', 'Slow'],
  ['fails-once', 'Fails once'],
  ['empty', 'Empty'],
];

/** Given: the scenario switch and the request log. Each scenario gets a new server and a new slider. */
export default function App() {
  const [scenario, setScenario] = useState<Scenario>('normal');
  useSyncExternalStore(subscribe, readVersion);

  return (
    <main className="app">
      <header className="app-header">
        <h1>Dish photos</h1>
        <label className="scenario-label">
          Server
          <select
            className="scenario"
            value={scenario}
            onChange={(event) => {
              const next = event.target.value as Scenario;
              switchServer(next);
              setScenario(next);
            }}
          >
            {SCENARIOS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </header>
      <PhotoSlider key={scenario} />
      <section className="requests" aria-label="Requests">
        <h2>Requests</h2>
        <p className="list-requests">Photo list requests: {log.lines.filter((line) => line === 'GET /api/photos').length}</p>
        <ol className="request-log">
          {log.lines.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ol>
      </section>
    </main>
  );
}
