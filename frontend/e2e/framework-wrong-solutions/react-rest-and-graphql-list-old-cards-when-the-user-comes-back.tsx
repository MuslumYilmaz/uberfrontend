// Wrong: The state holds the last answer with its endpoint and town, and the page loads while they differ from the choice. When the user comes back before the next answer is in, they match again, and the old cards are there at once.
import React, { useEffect, useMemo, useState } from 'react';
import { CabinCard } from './CabinCard';
import { request } from './server';

type CabinListProps = { endpoint: 'rest' | 'graphql'; town: string; order: 'recommended' | 'price' };
type Cabin = { id: string; name: string; town: string; nightlyCents: number; rating?: number };
type Answer = { question: string; cabins?: Cabin[]; error?: Error };

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

async function askRest(town: string): Promise<Cabin[]> {
  const parameters = new URLSearchParams({ town });
  const response = await request(`/api/cabins?${parameters}`, { method: 'GET', headers: { Accept: 'application/json' } });
  if (response.status !== 200) throw new Error((await response.json()).message);
  const { results } = await response.json();
  return results.map((row: any) => ({ id: row.id, name: row.cabin_name, town: row.town, nightlyCents: row.nightly_cents, rating: row.rating }));
}

const query = /* GraphQL */ `
  # The names on the left are the ones of this page.
  query WeekendCabins($place: String!) {
    page: cabins(town: $place) {
      nodes {
        __typename
        id
        name
        place: town { name }
        price: pricePerNight { nightlyCents: cents }
        rating
      }
    }
  }
`;

async function askGraphql(town: string): Promise<Cabin[]> {
  const headers = new Headers();
  headers.set('content-type', 'application/json; charset=utf-8');
  const response = await request('/graphql', { method: 'post', headers, body: JSON.stringify({ operationName: 'WeekendCabins', query, variables: { place: town } }) });
  if (!response.ok) throw new Error(`Status ${response.status}`);
  const { data, errors } = await response.json();
  if (errors && errors.length > 0) throw new Error(errors.map((error: any) => error.message).join(' '));
  return data.page.nodes.map((node: any) => ({
    id: node.id,
    name: node.name,
    town: node.place.name,
    nightlyCents: node.price.nightlyCents,
    rating: node.rating ?? undefined,
  }));
}

export function CabinList({ endpoint, town, order }: CabinListProps) {
  const question = JSON.stringify([endpoint, town]);
  const [answer, setAnswer] = useState<Answer | null>(null);

  useEffect(() => {
    let isCurrent = true;
    const keep = (part: Partial<Answer>) => isCurrent && setAnswer({ question, ...part });
    (endpoint === 'rest' ? askRest(town) : askGraphql(town)).then(
      (cabins) => keep({ cabins }),
      (error) => keep({ error }),
    );
    return () => {
      isCurrent = false;
    };
  }, [endpoint, question, town]);

  const current = answer?.question === question ? answer : null;
  const cabins = useMemo(() => {
    const list = [...(current?.cabins ?? [])];
    if (order === 'price') list.sort((a, b) => (a.nightlyCents === b.nightlyCents ? a.name.localeCompare(b.name) : a.nightlyCents - b.nightlyCents));
    return list;
  }, [current, order]);

  return (
    <section className="cabins" aria-label="Cabins" aria-busy={!current}>
      {!current && <p className="message" role="status">Loading cabins</p>}
      {current?.error && <p className="message" role="alert">Could not load cabins.</p>}
      {current?.cabins?.length === 0 && <p className="message" role="status">{`No cabins in ${town}.`}</p>}
      {cabins.length > 0 && (
        <ul className="cards">
          {cabins.map((cabin) => (
            <li key={cabin.id}>
              <CabinCard
                name={cabin.name}
                town={cabin.town}
                price={`${dollars.format(cabin.nightlyCents / 100)} per night`}
                rating={cabin.rating === undefined ? 'No rating yet' : `Rated ${cabin.rating.toFixed(1)} of 5`}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
