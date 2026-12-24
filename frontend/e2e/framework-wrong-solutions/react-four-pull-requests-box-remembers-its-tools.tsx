// Wrong: the box remembers the tools it found when it was ticked, so a lent tool stays.
import React, { useEffect, useState } from 'react';
import { getTools, postLoan, type ToolJson } from './server';
import './App.css';

interface ToolBase {
  id: string;
  name: string;
  depositCents: number;
}

type Tool =
  | (ToolBase & { status: 'free' | 'reserved' | 'repair' })
  | (ToolBase & { status: 'borrowed'; dueBack: string });

type ToolStatus = Tool['status'];

function readTool(json: ToolJson): Tool {
  const tool = { id: json.id, name: json.name, depositCents: json.deposit_cents };
  if (json.due_back) return { ...tool, status: 'borrowed', dueBack: json.due_back };
  if (json.in_repair) return { ...tool, status: 'repair' };
  return { ...tool, status: json.reserved ? 'reserved' : 'free' };
}

/** The library's tools, newest first. */
function fetchTools(): Promise<Tool[]> {
  return getTools().then((tools) => tools.map(readTool));
}

/** Borrows a tool and answers with the tool as it is now. */
function borrowTool(id: string): Promise<Tool> {
  return postLoan(id).then(readTool);
}

/** Whether people can borrow a tool with this status now. */
function canBorrow(status: ToolStatus): boolean {
  switch (status) {
    case 'free':
      return true;
    case 'reserved':
    case 'borrowed':
    case 'repair':
      return false;
  }
}

/** Turns an amount in cents into text for the page, such as €12.50. */
function formatDeposit(cents: number): string {
  const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
  return euros.format(cents / 100);
}

const LABELS: Record<ToolStatus, string> = {
  free: 'On the shelf',
  reserved: 'Reserved',
  borrowed: 'Borrowed',
  repair: 'In repair',
};

function StatusBadge({ status }: { status: ToolStatus }) {
  return (
    <span className="tool-status" data-status={status}>
      {LABELS[status]}
    </span>
  );
}

// The server sends days without a time. Such a day is read as midnight in UTC, so it is shown in UTC too.
const dueDay = new Intl.DateTimeFormat('en-IE', { day: 'numeric', month: 'short', timeZone: 'UTC' });

interface ToolRowProps {
  tool: Tool;
  onBorrow: (id: string) => void;
}

function ToolRow({ tool, onBorrow }: ToolRowProps) {
  return (
    <li className="tool" data-id={tool.id}>
      <div className="tool-facts">
        <span className="tool-name">{tool.name}</span>
        <StatusBadge status={tool.status} />
        <span className="tool-note">Deposit {formatDeposit(tool.depositCents)}</span>
        {tool.status === 'borrowed' && (
          <span className="tool-note">Due back {dueDay.format(new Date(tool.dueBack))}</span>
        )}
      </div>
      {canBorrow(tool.status) && (
        <button type="button" className="tool-borrow" aria-label={`Borrow ${tool.name}`} onClick={() => onBorrow(tool.id)}>
          Borrow
        </button>
      )}
    </li>
  );
}

type ToolOrder = 'newest' | 'name';

interface ToolListProps {
  tools: Tool[];
  onBorrow: (id: string) => void;
}

function ToolList({ tools, onBorrow }: ToolListProps) {
  const [kept, setKept] = useState<string[] | null>(null);
  const [order, setOrder] = useState<ToolOrder>('newest');

  const visible = kept ? tools.filter((tool) => kept.includes(tool.id)) : tools;
  const rows = order === 'name' ? [...visible].sort((a, b) => a.name.localeCompare(b.name)) : visible;

  return (
    <>
      <div className="controls">
        <label className="control">
          <input type="checkbox" checked={kept !== null} onChange={(event) => setKept(event.target.checked ? tools.filter((tool) => canBorrow(tool.status)).map((tool) => tool.id) : null)} />
          Only tools I can borrow now
        </label>
        <label className="control">
          Sort by
          <select value={order} onChange={(event) => setOrder(event.target.value as ToolOrder)}>
            <option value="newest">Newest first</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <ul className="tools">
        {rows.map((tool) => (
          <ToolRow key={tool.id} tool={tool} onBorrow={onBorrow} />
        ))}
      </ul>
    </>
  );
}

export default function App() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    fetchTools().then((loaded) => {
      if (ignore) return;
      setTools(loaded);
      setLoading(false);
    });
    return () => {
      ignore = true;
    };
  }, []);

  async function handleBorrow(id: string) {
    const borrowed = await borrowTool(id);
    setTools((current) => current.map((tool) => (tool.id === id ? borrowed : tool)));
  }

  return (
    <main className="library">
      <h1>Tool library</h1>
      {loading ? (
        <p className="loading">Loading the tools…</p>
      ) : (
        <ToolList tools={tools} onBorrow={handleBorrow} />
      )}
    </main>
  );
}
