// Wrong: the leave function remembers a position, and the positions move when others leave
// Fails: event-channel-leave-and-return, event-channel-other-event, event-channel-taxis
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
  const lists: Record<string, Listener[]> = {};
  const waiting: Array<{ name: EventName; text: string }> = [];
  let delivering = false;

  function deliver(name: EventName, text: string) {
    for (const listener of [...(lists[name] ?? [])]) {
      if (!lists[name].includes(listener)) continue;
      try {
        listener(text);
      } catch (error) {
        onError(error);
      }
    }
  }

  return {
    join(name, listener) {
      lists[name] = lists[name] ?? [];
      const position = lists[name].push(listener) - 1;
      return () => {
        lists[name].splice(position, 1);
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
