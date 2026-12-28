// Wrong: Cabins count only for the last request. A failure counts when its endpoint and its town are the chosen ones, so the older of two requests for one town puts its message on the page.
import React, { useEffect, useRef, useState } from 'react';
import { CabinCard } from './CabinCard';
import { request } from './server';

interface CabinListProps {
  endpoint: 'rest' | 'graphql';
  town: string;
  order: 'recommended' | 'price';
}

/** A cabin as this page uses it, whichever endpoint it came from. */
interface Cabin {
  id: string;
  name: string;
  town: string;
  cents: number;
  rating: number | null;
}

interface RestCabin {
  id: number;
  cabin_name: string;
  town: string;
  nightly_cents: number;
  rating?: number;
}

async function loadFromRest(town: string, signal?: AbortSignal): Promise<Cabin[]> {
  const response = await request(`/api/cabins?town=${encodeURIComponent(town)}`, { signal });
  if (!response.ok) throw new Error(`REST answered with the status ${response.status}`);
  const { results }: { results: RestCabin[] } = await response.json();
  return results.map((cabin) => ({
    id: String(cabin.id),
    name: cabin.cabin_name,
    town: cabin.town,
    cents: cabin.nightly_cents,
    rating: cabin.rating ?? null,
  }));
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

async function loadFromGraphql(town: string, signal?: AbortSignal): Promise<Cabin[]> {
  const response = await request('/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: cabinsQuery, variables: { town } }),
    signal,
  });
  if (!response.ok) throw new Error(`GraphQL answered with the status ${response.status}`);
  const { data, errors }: GraphqlAnswer = await response.json();
  if (errors?.length || !data?.cabins) throw new Error(errors?.[0]?.message ?? 'GraphQL sent no cabins');
  return data.cabins.nodes.map((cabin) => ({
    id: cabin.id,
    name: cabin.name,
    town: cabin.town.name,
    cents: cabin.pricePerNight.cents,
    rating: cabin.rating,
  }));
}

const loaders = { rest: loadFromRest, graphql: loadFromGraphql };

export function CabinList({ endpoint, town, order }: CabinListProps) {
  const [cabins, setCabins] = useState<Cabin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);

  const choice = `${endpoint} ${town}`;
  const chosen = useRef(choice);
  chosen.current = choice;

  useEffect(() => {
    let ignore = false;
    setCabins([]);
    setIsLoading(true);
    setHasFailed(false);
    loaders[endpoint](town)
      .then((loaded) => {
        if (ignore) return;
        setCabins(loaded);
        setIsLoading(false);
      })
      .catch(() => {
        if (chosen.current !== choice) return;
        setHasFailed(true);
        setIsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [endpoint, town, choice]);

  let message = '';
  if (isLoading) message = 'Loading cabins';
  else if (hasFailed) message = 'Could not load cabins.';
  else if (cabins.length === 0) message = `No cabins in ${town}.`;

  return (
    <section className="cabins" aria-label="Cabins">
      <p className="message" role="status">
        {message}
      </p>
      <ul className="cards">
        {inOrder(cabins, order).map((cabin) => (
          <li key={cabin.id}>
            <CabinCard
              name={cabin.name}
              town={cabin.town}
              price={`$${(cabin.cents / 100).toFixed(2)} per night`}
              rating={cabin.rating === null ? 'No rating yet' : `Rated ${cabin.rating} of 5`}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function inOrder(cabins: Cabin[], order: CabinListProps['order']): Cabin[] {
  if (order === 'recommended') return cabins;
  // sort() changes the array it is called on, so it gets a copy.
  return [...cabins].sort((a, b) => a.cents - b.cents || a.name.localeCompare(b.name));
}
