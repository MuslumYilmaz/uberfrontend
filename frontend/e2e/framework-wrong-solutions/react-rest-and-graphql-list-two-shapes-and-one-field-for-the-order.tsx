// Wrong: Both loaders hand on their own shape. The cards ask for the endpoint, but the sorting knows only the price field of REST.
import React, { useEffect, useState } from 'react';
import { CabinCard } from './CabinCard';
import { request } from './server';

interface CabinListProps {
  endpoint: 'rest' | 'graphql';
  town: string;
  order: 'recommended' | 'price';
}

interface RestCabin {
  id: number;
  cabin_name: string;
  town: string;
  nightly_cents: number;
  rating?: number;
}

async function loadFromRest(town: string, signal?: AbortSignal): Promise<any[]> {
  const response = await request(`/api/cabins?town=${encodeURIComponent(town)}`, { signal });
  if (!response.ok) throw new Error(`REST answered with the status ${response.status}`);
  const { results }: { results: RestCabin[] } = await response.json();
  return results;
}

const cabinsQuery = `
  query CabinsInTown($town: String!) {
    cabins(town: $town) {
      nodes {
        id
        name
        town { name }
        pricePerNight { cents }
        rating
      }
    }
  }
`;

interface GraphqlCabin {
  id: string;
  name: string;
  town: { name: string };
  pricePerNight: { cents: number };
  rating: number | null;
}

interface GraphqlAnswer {
  data?: { cabins: { nodes: GraphqlCabin[] } | null } | null;
  errors?: { message: string }[];
}

async function loadFromGraphql(town: string, signal?: AbortSignal): Promise<any[]> {
  const response = await request('/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: cabinsQuery, variables: { town } }),
    signal,
  });
  if (!response.ok) throw new Error(`GraphQL answered with the status ${response.status}`);
  const { data, errors }: GraphqlAnswer = await response.json();
  if (errors?.length || !data?.cabins) throw new Error(errors?.[0]?.message ?? 'GraphQL sent no cabins');
  return data.cabins.nodes;
}

const loaders = { rest: loadFromRest, graphql: loadFromGraphql };

type ListState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'loaded'; town: string; cabins: any[] };

export function CabinList({ endpoint, town, order }: CabinListProps) {
  const [state, setState] = useState<ListState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      let next: ListState;
      try {
        next = { status: 'loaded', town, cabins: await loaders[endpoint](town, controller.signal) };
      } catch {
        next = { status: 'failed' };
      }
      // After a newer choice, this answer has no place on the page any more.
      if (!controller.signal.aborted) setState(next);
    }

    setState({ status: 'loading' });
    load();
    return () => controller.abort();
  }, [endpoint, town]);

  return <CabinCards state={state} order={order} />;
}

function CabinCards({ state, order }: { state: ListState; order: CabinListProps['order'] }) {
  const cabins = state.status === 'loaded' ? inOrder(state.cabins, order) : [];
  return (
    <section className="cabins" aria-label="Cabins">
      <p className="message" role="status">
        {messageFor(state)}
      </p>
      <ul className="cards">
        {cabins.map((cabin) => (
          <li key={cabin.id}>
            <CabinCard
              name={cabin.cabin_name ?? cabin.name}
              town={cabin.town.name ?? cabin.town}
              price={`$${((cabin.nightly_cents ?? cabin.pricePerNight.cents) / 100).toFixed(2)} per night`}
              rating={cabin.rating == null ? 'No rating yet' : `Rated ${cabin.rating} of 5`}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function messageFor(state: ListState): string {
  if (state.status === 'loading') return 'Loading cabins';
  if (state.status === 'failed') return 'Could not load cabins.';
  return state.cabins.length === 0 ? `No cabins in ${state.town}.` : '';
}

function inOrder(cabins: any[], order: CabinListProps['order']): any[] {
  if (order === 'recommended') return cabins;
  // sort() changes the array it is called on, so it gets a copy.
  return [...cabins].sort((a, b) => a.nightly_cents - b.nightly_cents || (a.cabin_name ?? a.name).localeCompare(b.cabin_name ?? b.name));
}
