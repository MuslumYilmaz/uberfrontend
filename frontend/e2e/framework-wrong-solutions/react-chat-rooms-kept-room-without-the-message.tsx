// Wrong: The rooms are kept, but a message is not added to its room when the answer comes in after the user has left it.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { fetchMessages, fetchRoom, fetchRooms, sendMessage, type ChatMessage, type RoomSummary } from './chatApi';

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
  const [openId, setOpenId] = useState('');
  const [loaded, setLoaded] = useState<Record<string, { people?: string[]; messages?: ChatMessage[] }>>({});
  const [text, setText] = useState('');
  const shownId = useRef('');
  shownId.current = openId;

  useEffect(() => {
    fetchRooms().then((list) => {
      setRooms(list);
      openRoom(list[0].id);
    });
  }, []);

  const changeRoom = (id: string, change: (room: { people?: string[]; messages?: ChatMessage[] }) => object) =>
    setLoaded((before) => ({ ...before, [id]: { ...before[id], ...change(before[id] ?? {}) } }));

  function openRoom(id: string) {
    setOpenId(id);
    if (loaded[id]) return;
    changeRoom(id, () => ({}));
    fetchRoom(id).then(({ people }) => changeRoom(id, () => ({ people })));
    fetchMessages(id).then((messages) => changeRoom(id, () => ({ messages })));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    const id = openId;
    setText('');
    sendMessage(id, { author: user, text }).then((message) =>
      shownId.current === id && changeRoom(id, (room) => ({ messages: room.messages && [...room.messages, message] })),
    );
  }

  const people = loaded[openId]?.people;
  const messages = loaded[openId]?.messages;
  return (
    <div className="chat">
      <nav aria-label="Rooms">
        {rooms.map((room) => (
          <button key={room.id} type="button" aria-current={room.id === openId ? 'true' : undefined} onClick={() => openRoom(room.id)}>
            {room.name}
          </button>
        ))}
      </nav>
      {openId && (
        <section className="room">
          <h2>{rooms.find((room) => room.id === openId)?.name}</h2>
          {people && messages ? (
            <>
              <p className="people">People: {[user, ...people.filter((person) => person !== user)].join(', ')}</p>
              <MessageList messages={messages} />
            </>
          ) : (
            <p className="loading">Loading the room</p>
          )}
          <form className="write" onSubmit={submit}>
            <label>
              Message <input value={text} onChange={(event) => setText(event.target.value)} />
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
    flex-flow: row wrap;
  }
}
`;
document.head.append(layoutStyles);
