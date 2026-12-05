// Wrong (task 1): a camera shows when it passes any one active filter instead of all of them.
import React, { useState } from 'react';
import './App.css';

export type Status = 'online' | 'degraded' | 'offline';

export type Camera = {
  id: string;
  name: string;
  site: string;
  status: Status;
  lastSeen: string;
};

/** Every camera, in the order the dashboard lists them. */
export const CAMERAS: Camera[] = [
  { id: 'cam-1', name: 'Lobby Entrance', site: 'HQ', status: 'online', lastSeen: '1 min ago' },
  { id: 'cam-2', name: 'Loading Dock', site: 'Warehouse', status: 'offline', lastSeen: '3 h ago' },
  { id: 'cam-3', name: 'Parking North', site: 'HQ', status: 'degraded', lastSeen: '4 min ago' },
  { id: 'cam-4', name: 'Server Room', site: 'HQ', status: 'online', lastSeen: 'just now' },
  { id: 'cam-5', name: 'Aisle 4', site: 'Store', status: 'online', lastSeen: '2 min ago' },
  { id: 'cam-6', name: 'Back Office', site: 'Store', status: 'offline', lastSeen: '2 days ago' },
  { id: 'cam-7', name: 'Lobby Elevator', site: 'HQ', status: 'offline', lastSeen: '25 min ago' },
  { id: 'cam-8', name: 'Front Gate', site: 'Warehouse', status: 'online', lastSeen: '1 min ago' },
  { id: 'cam-9', name: 'Checkout Lane', site: 'Store', status: 'degraded', lastSeen: '6 min ago' },
  { id: 'cam-10', name: 'Warehouse Lobby', site: 'Warehouse', status: 'online', lastSeen: '3 min ago' },
];

/** The sites, in the order the site filter offers them. */
export const SITES = ['HQ', 'Warehouse', 'Store'];

export const STATUS_LABELS: Record<Status, string> = {
  online: 'Online',
  degraded: 'Degraded',
  offline: 'Offline',
};

/** One camera, as the dashboard shows it. */
export function CameraCard({ camera }: { camera: Camera }) {
  return (
    <li className="camera-card" data-status={camera.status}>
      <span className="camera-name">{camera.name}</span>
      <span className="camera-site">{camera.site}</span>
      <span className={`camera-status status-${camera.status}`}>{STATUS_LABELS[camera.status]}</span>
      <span className="camera-seen">Last seen {camera.lastSeen}</span>
    </li>
  );
}

/** What the dashboard shows instead of cards when no camera matches the filters. */
export function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="empty" role="status">
      <p className="empty-text">No cameras match these filters.</p>
      <button type="button" className="clear-filters" onClick={onClear}>
        Clear filters
      </button>
    </div>
  );
}

type StatusFilter = 'all' | Status;

export default function App() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [site, setSite] = useState('all');
  const [offlineOnly, setOfflineOnly] = useState(false);

  // Derived on every render: the filters are the only state.
  const query = search.trim().toLowerCase();
  const visible = CAMERAS.filter((camera) => {
    const tests = [
      query ? camera.name.toLowerCase().includes(query) : null,
      status === 'all' ? null : camera.status === status,
      site === 'all' ? null : camera.site === site,
      offlineOnly ? camera.status === 'offline' : null,
    ].filter((test) => test !== null);
    return tests.length === 0 || tests.some(Boolean);
  });

  const clearFilters = () => {
    setSearch('');
    setStatus('all');
    setSite('all');
    setOfflineOnly(false);
  };

  return (
    <main className="dashboard">
      <h1 className="dashboard-title">Cameras</h1>
      <div className="toolbar">
        <label className="field">
          <span className="field-label">Search</span>
          <input
            className="search"
            type="search"
            placeholder="Camera name"
            value={search}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => setSearch(event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field-label">Status</span>
          <select
            className="status-filter"
            value={status}
            onChange={(event: React.ChangeEvent<HTMLSelectElement>) => setStatus(event.target.value as StatusFilter)}
          >
            <option value="all">All statuses</option>
            <option value="online">Online</option>
            <option value="degraded">Degraded</option>
            <option value="offline">Offline</option>
          </select>
        </label>
        <label className="field">
          <span className="field-label">Site</span>
          <select
            className="site-filter"
            value={site}
            onChange={(event: React.ChangeEvent<HTMLSelectElement>) => setSite(event.target.value)}
          >
            <option value="all">All sites</option>
            {SITES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="toggle">
          <input
            className="offline-only"
            type="checkbox"
            checked={offlineOnly}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => setOfflineOnly(event.target.checked)}
          />
          Offline only
        </label>
      </div>
      <p className="result-count">
        Showing {visible.length} of {CAMERAS.length} cameras
      </p>
      {visible.length > 0 ? (
        <ul className="camera-grid">
          {visible.map((camera) => (
            <CameraCard key={camera.id} camera={camera} />
          ))}
        </ul>
      ) : (
        <EmptyState onClear={clearFilters} />
      )}
    </main>
  );
}
