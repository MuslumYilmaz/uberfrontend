// Wrong: an event that nobody hears is kept for the next listener
// Fails: event-channel-other-event
import { createContext, useContext, useLayoutEffect, useRef } from 'react';

export type EventName = 'arrival' | 'bus';
export type Listener = (text: string) => void;

/** Carries the events of one station. */
export interface Channel {
  /** Adds a listener for one kind of event. Returns its leave function. */
  join(name: EventName, listener: Listener): () => void;
  /** Sends an event to the listeners that joined for this name. */
  send(name: EventName, text: string): void;
}

/** Holds the channel of the station that a component stands in. */
export const ChannelContext = createContext<Channel | null>(null);

/** Makes one channel. When a listener throws, `onError` gets the error. `onError` itself never throws. */
export function createChannel(onError: (error: unknown) => void): Channel {
  const listeners = new Map<EventName, Set<Listener>>();
  const waiting: Array<{ name: EventName; text: string }> = [];
  let delivering = false;
  let kept: Array<{ name: EventName; text: string }> = [];

  function deliver(name: EventName, text: string) {
    const joined = listeners.get(name);
    if (!joined || joined.size === 0) {
      kept.push({ name, text });
      return;
    }
    for (const listener of [...joined]) {
      // An earlier listener may have taken this one out.
      if (!joined.has(listener)) continue;
      try {
        listener(text);
      } catch (error) {
        onError(error);
      }
    }
  }

  return {
    join(name, listener) {
      const joined = listeners.get(name) ?? new Set<Listener>();
      listeners.set(name, joined);
      joined.add(listener);
      kept.filter((event) => event.name === name).forEach((event) => listener(event.text));
      kept = kept.filter((event) => event.name !== name);
      return () => {
        joined.delete(listener);
      };
    },
    send(name, text) {
      waiting.push({ name, text });
      if (delivering) return;
      delivering = true;
      try {
        while (waiting.length > 0) {
          const event = waiting.shift()!;
          deliver(event.name, event.text);
        }
      } finally {
        delivering = false;
      }
    },
  };
}

function useChannel(): Channel {
  const channel = useContext(ChannelContext);
  if (!channel) throw new Error('This component does not stand in a station.');
  return channel;
}

/** Calls the listener for every event with this name while the component is on the page. */
export function useListen(name: EventName, listener: Listener): void {
  const channel = useChannel();
  const newest = useRef(listener);

  useLayoutEffect(() => {
    newest.current = listener;
  });

  useLayoutEffect(() => channel.join(name, (text) => newest.current(text)), [channel, name]);
}

/** Returns the function that sends an event to the station. */
export function useSend(): Channel['send'] {
  return useChannel().send;
}
