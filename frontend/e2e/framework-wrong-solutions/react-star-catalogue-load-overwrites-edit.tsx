// Wrong (task 4): the load replaces a star already in the table with the loaded copy, so an edit is lost.
import React, { useEffect, useRef, useState } from 'react';
import './App.css';

// Given code: the catalogue, the mock API and its failure switches. Treat it as given.
type Star = { id: string; name: string; constellation: string; magnitude: number };

// The catalogue the page opens with. A lower magnitude is a brighter star.
const LOCAL_STARS: Star[] = [
  { id: 's1', name: 'Vega', constellation: 'Lyra', magnitude: 0 },
  { id: 's2', name: 'Deneb', constellation: 'Cygnus', magnitude: 1.3 },
  { id: 's3', name: 'Altair', constellation: 'Aquila', magnitude: 0.8 },
  { id: 's4', name: 'Mizar', constellation: 'Ursa Major', magnitude: 2.2 },
  { id: 's5', name: 'Polaris', constellation: 'Ursa Minor', magnitude: 2 },
];

const CONSTELLATIONS = ['Aquila', 'Bootes', 'Cygnus', 'Lyra', 'Orion', 'Scorpius', 'Ursa Major', 'Ursa Minor'];

// Magnitudes are shown with one decimal: 0.0, 1.3, -0.1.
function formatMagnitude(magnitude: number): string {
  return magnitude.toFixed(1);
}

const REMOTE_STARS: Record<string, Star> = {
  s3: { id: 's3', name: 'Altair', constellation: 'Aquila', magnitude: 0.8 },
  s6: { id: 's6', name: 'Arcturus', constellation: 'Bootes', magnitude: -0.1 },
  s7: { id: 's7', name: 'Antares', constellation: 'Scorpius', magnitude: 1.1 },
  s8: { id: 's8', name: 'Betelgeuse', constellation: 'Orion', magnitude: 0.5 },
};

let failIds = false;
let failStar = false;
let idsAnswers = 0;

// Mock API, treat it as given. The two buttons the starter renders call these, so the next request of that kind fails once.
function failNextIdsRequest(): void {
  failIds = true;
}
function failNextStarRequest(): void {
  failStar = true;
}

// Mock API: tonight's targets, as star ids in observing order, after 300 ms. The list changes during the night:
// the first answer is s6, s3, s7 and every later one is s7, s8, s6.
function fetchTargetIds(): Promise<string[]> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (failIds) {
        failIds = false;
        reject(new Error('The targets service did not answer'));
        return;
      }
      idsAnswers += 1;
      resolve(idsAnswers === 1 ? ['s6', 's3', 's7'] : ['s7', 's8', 's6']);
    }, 300);
  });
}

// Mock API: one star's details by id, after 200 ms.
function fetchStar(id: string): Promise<Star> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (failStar && id === 's7') {
        failStar = false;
        reject(new Error(`The star service did not answer for ${id}`));
        return;
      }
      const star = REMOTE_STARS[id];
      if (star) resolve({ ...star });
      else reject(new Error(`No star with id ${id}`));
    }, 200);
  });
}

type Status = 'idle' | 'loading' | 'error';
type AddErrors = { name?: string; constellation?: string; magnitude?: string };

const MAGNITUDE_PATTERN = /^-?\d+(\.\d)?$/;
const MAGNITUDE_ERROR = 'Enter a magnitude from -2 to 7 with at most one decimal.';

function parseMagnitude(text: string): number | null {
  const value = text.trim();
  if (!MAGNITUDE_PATTERN.test(value)) return null;
  const magnitude = Number(value);
  return magnitude >= -2 && magnitude <= 7 ? magnitude : null;
}

type StarRowProps = {
  star: Star;
  target: boolean;
  editing: boolean;
  onEdit: (id: string) => void;
  onSave: (id: string, magnitude: number) => void;
  onCancel: () => void;
};

function StarRow({ star, target, editing, onEdit, onSave, onCancel }: StarRowProps) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editing) {
      setDraft(formatMagnitude(star.magnitude));
      setError('');
    }
  }, [editing, star.magnitude]);

  function save() {
    const magnitude = parseMagnitude(draft);
    if (magnitude === null) {
      setError(MAGNITUDE_ERROR);
      return;
    }
    onSave(star.id, magnitude);
  }

  return (
    <tr className="star" data-id={star.id} data-target={target ? 'true' : 'false'}>
      <td className="name">{star.name}</td>
      <td className="constellation">{star.constellation}</td>
      <td className="magnitude">
        {editing ? (
          <>
            <input
              className="edit-magnitude"
              aria-label={`Magnitude of ${star.name}`}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') save();
                if (event.key === 'Escape') onCancel();
              }}
            />
            {error && <p className="edit-error">{error}</p>}
          </>
        ) : (
          formatMagnitude(star.magnitude)
        )}
      </td>
      <td className="actions">
        {editing ? (
          <>
            <button type="button" aria-label={`Save ${star.name}`} onClick={save}>
              Save
            </button>
            <button type="button" aria-label={`Cancel ${star.name}`} onClick={onCancel}>
              Cancel
            </button>
          </>
        ) : (
          <button type="button" aria-label={`Edit ${star.name}`} onClick={() => onEdit(star.id)}>
            Edit
          </button>
        )}
      </td>
    </tr>
  );
}

export default function App() {
  const [stars, setStars] = useState<Star[]>(LOCAL_STARS);
  const [targetIds, setTargetIds] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [constellation, setConstellation] = useState('');
  const [magnitude, setMagnitude] = useState('');
  const [errors, setErrors] = useState<AddErrors>({});
  const nextId = useRef(1);

  function addStar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: AddErrors = {};
    const trimmed = name.trim();
    if (!trimmed) found.name = 'Enter a name.';
    else if (stars.some((star) => star.name.toLowerCase() === trimmed.toLowerCase())) found.name = 'A star with this name is already listed.';
    if (!CONSTELLATIONS.includes(constellation)) found.constellation = 'Choose a constellation.';
    const parsed = parseMagnitude(magnitude);
    if (parsed === null) found.magnitude = MAGNITUDE_ERROR;
    setErrors(found);
    if (found.name || found.constellation || found.magnitude || parsed === null) return;
    const id = `local-${nextId.current}`;
    nextId.current += 1;
    setStars((current) => [...current, { id, name: trimmed, constellation, magnitude: parsed }]);
    setName('');
    setConstellation('');
    setMagnitude('');
  }

  async function loadTargets() {
    setStatus('loading');
    try {
      // The details need the ids, so the second call waits for the first; the details themselves can load together.
      const ids = await fetchTargetIds();
      const details = await Promise.all(ids.map((id) => fetchStar(id)));
      setStars((current) => {
        const loaded = new Map(details.map((star) => [star.id, star]));
        const known = new Set(current.map((star) => star.id));
        return [...current.map((star) => loaded.get(star.id) ?? star), ...details.filter((star) => !known.has(star.id))];
      });
      setTargetIds(ids);
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  }

  function saveMagnitude(id: string, value: number) {
    setStars((current) => current.map((star) => (star.id === id ? { ...star, magnitude: value } : star)));
    setEditingId(null);
  }

  return (
    <main className="catalogue">
      <h1>Star catalogue</h1>
      <div className="mock-controls">
        <button type="button" className="fail-ids" onClick={failNextIdsRequest}>
          Fail the next ids request
        </button>
        <button type="button" className="fail-star" onClick={failNextStarRequest}>
          Fail the next request for s7
        </button>
      </div>

      <form className="add-star" noValidate onSubmit={addStar}>
        <label>
          Name
          <input className="star-name" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        {errors.name && <p className="name-error">{errors.name}</p>}
        <label>
          Constellation
          <select className="constellation-select" value={constellation} onChange={(event) => setConstellation(event.target.value)}>
            <option value="">Choose a constellation</option>
            {CONSTELLATIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        {errors.constellation && <p className="constellation-error">{errors.constellation}</p>}
        <label>
          Magnitude
          <input className="star-magnitude" inputMode="decimal" value={magnitude} onChange={(event) => setMagnitude(event.target.value)} />
        </label>
        {errors.magnitude && <p className="magnitude-error">{errors.magnitude}</p>}
        <button type="submit">Add star</button>
      </form>

      <div className="targets">
        <button type="button" className="load-targets" disabled={status === 'loading'} onClick={loadTargets}>
          Load tonight's targets
        </button>
        {status === 'loading' && <p className="status">Loading tonight's targets…</p>}
        {status === 'error' && <p className="status">Could not load tonight's targets. Try again.</p>}
      </div>

      <p className="star-count">{stars.length} stars</p>
      <table className="stars">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Constellation</th>
            <th scope="col">Magnitude</th>
            <th scope="col">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {stars.map((star) => (
            <StarRow
              key={star.id}
              star={star}
              target={targetIds.includes(star.id)}
              editing={editingId === star.id}
              onEdit={setEditingId}
              onSave={saveMagnitude}
              onCancel={() => setEditingId(null)}
            />
          ))}
        </tbody>
      </table>
    </main>
  );
}
