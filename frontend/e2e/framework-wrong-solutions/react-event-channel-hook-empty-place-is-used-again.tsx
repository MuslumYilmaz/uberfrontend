// Wrong: a listener that comes back gets the first empty place, and not the last one
// Fails: event-channel-leave-and-return, event-channel-taxis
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
  const lists: Record<string, Array<Listener | null>> = {};
  const waiting: Array<{ name: EventName; text: string }> = [];
  let delivering = false;

  function deliver(name: EventName, text: string) {
    const places = lists[name] ?? [];
    [...places].forEach((listener, at) => {
      if (!listener || places[at] !== listener) return;
      try {
        listener(text);
      } catch (error) {
        onError(error);
      }
    });
  }

  return {
    join(name, listener) {
      lists[name] = lists[name] ?? [];
      const places = lists[name];
      const free = places.indexOf(null);
      const at = free === -1 ? places.length : free;
      places[at] = listener;
      let here = true;
      return () => {
        if (here) places[at] = null;
        here = false;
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
