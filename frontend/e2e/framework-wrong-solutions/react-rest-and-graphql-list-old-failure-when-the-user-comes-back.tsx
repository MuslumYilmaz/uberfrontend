// Wrong: An answer without cabins stays in the state together with its choice. When the user comes back to a town that failed, the old failure is there at once, and the page never says that it loads.
import React, { useEffect, useState } from 'react';
import { CabinCard } from './CabinCard';
import { request } from './server';

interface Props {
  endpoint: 'rest' | 'graphql';
  town: string;
  order: 'recommended' | 'price';
}

type Cabin = { id: string; name: string; town: string; cents: number; rating?: number | null };
type Answer = { key: string; failed: boolean; cabins: Cabin[] };

const query = `query Q($town: String!) { cabins(town: $town) { nodes { id name town { name } pricePerNight { cents } rating } } }`;

async function load(endpoint: Props['endpoint'], town: string): Promise<Cabin[]> {
  const response =
    endpoint === 'rest'
      ? await request(`/api/cabins?town=${encodeURIComponent(town)}`)
      : await request('/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, variables: { town } }),
        });
  if (!response.ok) throw new Error('status');
  const body = await response.json();
  if (endpoint === 'rest') {
    return body.results.map((c: any) => ({ id: String(c.id), name: c.cabin_name, town: c.town, cents: c.nightly_cents, rating: c.rating }));
  }
  if (body.errors) throw new Error('errors');
  return body.data.cabins.nodes.map((c: any) => ({ id: c.id, name: c.name, town: c.town.name, cents: c.pricePerNight.cents, rating: c.rating }));
}

export function CabinList({ endpoint, town, order }: Props) {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const key = `${endpoint} ${town}`;

  useEffect(() => {
    let current = true;
    setAnswer((old) => (old && old.cabins.length > 0 ? null : old));
    load(endpoint, town).then(
      (cabins) => current && setAnswer({ key, failed: false, cabins }),
      () => current && setAnswer({ key, failed: true, cabins: [] }),
    );
    return () => {
      current = false;
    };
  }, [endpoint, town]);

  const shown = answer && answer.key === key ? answer : null;
  const cabins = shown ? [...shown.cabins] : [];
  if (order === 'price') cabins.sort((a, b) => a.cents - b.cents || a.name.localeCompare(b.name));
  const message = !shown
    ? 'Loading cabins'
    : shown.failed
      ? 'Could not load cabins.'
      : shown.cabins.length
        ? ''
        : `No cabins in ${town}.`;

  return (
    <section className="cabins" aria-label="Cabins">
      <p className="message" role="status">{message}</p>
      <ul className="cards">
        {cabins.map((c) => (
          <li key={c.id}>
            <CabinCard
              name={c.name}
              town={c.town}
              price={`$${(c.cents / 100).toFixed(2)} per night`}
              rating={c.rating ? `Rated ${c.rating} of 5` : 'No rating yet'}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}