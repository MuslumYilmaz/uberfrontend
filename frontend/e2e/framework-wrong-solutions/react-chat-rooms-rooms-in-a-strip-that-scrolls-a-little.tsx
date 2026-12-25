// Wrong: The rooms stand in one row that has to be scrolled sideways on a phone to reach the last one.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { fetchMessages, fetchRoom, fetchRooms, sendMessage, type ChatMessage, type RoomSummary } from './chatApi';

/** The open room, as far as the server has answered: its people and its messages are missing at first. */
interface OpenRoom extends RoomSummary {
  people?: string[];
  messages?: ChatMessage[];
}

export function Chat() {
  const [user, setUser] = useState('');
  return user ? <Rooms user={user} /> : <JoinForm onJoin={setUser} />;
}

function JoinForm({ onJoin }: { onJoin: (name: string) => void }) {
  const [name, setName] = useState('');

  function join(event: React.FormEvent) {
    event.preventDefault();
    // Without its spaces a blank name is empty, and with an empty name this form stays.
    onJoin(name.trim());
  }

  return (
    <form className="join" onSubmit={join}>
      <label>
        Your name <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <button type="submit">Join</button>
    </form>
  );
}

function Rooms({ user }: { user: string }) {
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [open, setOpen] = useState<OpenRoom | null>(null);
  // Texts that are not sent yet, by the id of the room in which they were typed.
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchRooms().then((list) => {
      setRooms(list);
      openRoom(list[0]);
    });
  }, []);

  function openRoom({ id, name }: RoomSummary) {
    setOpen({ id, name });
    fetchRoom(id).then(({ people }) => changeRoom(id, (room) => ({ ...room, people })));
    fetchMessages(id).then((messages) => changeRoom(id, (room) => ({ ...room, messages })));
  }

  /** Puts an answer about the room `id` on the page, but only while this room is the open one. */
  function changeRoom(id: string, change: (room: OpenRoom) => OpenRoom) {
    setOpen((room) => (room?.id === id ? change(room) : room));
  }

  function send(event: React.FormEvent, id: string) {
    event.preventDefault();
    const text = (drafts[id] ?? '').trim();
    if (!text) return;
    setDrafts({ ...drafts, [id]: '' });
    sendMessage(id, { author: user, text }).then((message) =>
      // A room without messages is loading again, and its list will have the new message too.
      changeRoom(id, (room) => ({ ...room, messages: room.messages && [...room.messages, message] })),
    );
  }

  return (
    <div className="chat">
      <nav aria-label="Rooms">
        {rooms.map((room) => (
          <button key={room.id} type="button" aria-current={room.id === open?.id} onClick={() => openRoom(room)}>
            {room.name}
          </button>
        ))}
      </nav>
      {open && (
        <section className="room">
          <h2>{open.name}</h2>
          {open.people && open.messages ? (
            <>
              <p className="people">People: {[user, ...open.people.filter((person) => person !== user)].join(', ')}</p>
              <MessageList messages={open.messages} />
            </>
          ) : (
            <p className="loading">Loading the room</p>
          )}
          <form className="write" onSubmit={(event) => send(event, open.id)}>
            <label>
              Message <input value={drafts[open.id] ?? ''} onChange={(event) => setDrafts({ ...drafts, [open.id]: event.target.value })} />
            </label>
            <button type="submit">Send</button>
          </form>
        </section>
      )}
    </div>
  );
}

function MessageList({ messages }: { messages: ChatMessage[] }) {
  const list = useRef<HTMLOListElement>(null);

  // The new messages are in the list now, and the browser has not painted them yet.
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages]);

  return (
    <ol className="messages" aria-label="Messages" tabIndex={0} ref={list}>
      {messages.map((message) => (
        <li key={message.id} className="message">
          <strong>{message.author}</strong>
          <p className="message-text">{message.text}</p>
        </li>
      ))}
    </ol>
  );
}

// The layout, which a reader writes into src/App.css.
const layoutStyles = document.createElement('style');
layoutStyles.textContent = `
.chat {
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr);
  gap: 16px;
  flex: 1;
  min-height: 0;
}

.chat nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.room {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
}

.loading,
.messages {
  flex: 1;
}

.messages {
  overflow-y: auto;
}

.message + .message {
  margin-top: 8px;
}

.message-text {
  overflow-wrap: anywhere;
}

.write,
.write label {
  display: flex;
  align-items: center;
  gap: 8px;
}

.write label,
.write input {
  flex: 1;
  min-width: 0;
}

@media (max-width: 600px) {
  .chat {
    grid-template-rows: auto minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
  }

  .chat nav {
    flex-flow: row;
    overflow-x: auto;
  }

  .chat nav button {
    flex: none;
    padding: 6px;
    font-size: 13px;
    white-space: nowrap;
  }
}
`;
document.head.append(layoutStyles);
