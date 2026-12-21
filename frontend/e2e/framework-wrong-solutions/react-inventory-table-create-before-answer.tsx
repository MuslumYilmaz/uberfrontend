// Wrong (task 3): the new item is shown before the server answers and stays when the request fails.
import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

// Given code: the local inventory, the mock server and its failure switches. Treat it as given.
type Item = { id: string; name: string; quantity: number; supplierId: string };
type Supplier = { id: string; name: string };

// The inventory the page opens with, before anything loads.
const LOCAL_ITEMS: Item[] = [
  { id: 'i1', name: 'Hex bolts', quantity: 120, supplierId: 's1' },
  { id: 'i2', name: 'Wood screws', quantity: 80, supplierId: 's2' },
  { id: 'i3', name: 'Hinges', quantity: 15, supplierId: 's3' },
];

// The supplier ids the add form offers, in this order.
const SUPPLIER_IDS = ['s1', 's2', 's3'];

// Mock server, treat it as given. It keeps its own copy of the inventory: every request reads or changes it, so a
// change the server accepted is still there on the next load.
const serverItems: Item[] = [
  { id: 'i1', name: 'Hex bolts', quantity: 120, supplierId: 's1' },
  { id: 'i2', name: 'Wood screws', quantity: 75, supplierId: 's2' },
  { id: 'i4', name: 'Wall plugs', quantity: 300, supplierId: 's1' },
  { id: 'i5', name: 'Cable ties', quantity: 0, supplierId: 's9' },
];
const serverSuppliers: Supplier[] = [
  { id: 's1', name: 'Kestrel Hardware' },
  { id: 's2', name: 'Brightline Tools' },
  { id: 's3', name: 'Harbor Supply' },
];
let nextServerId = 6;
let failData = false;
let failSuppliers = false;

// The two buttons the starter renders call these: the next data request (load, create, update or delete), or the next
// suppliers request, fails once and changes nothing on the server.
function failNextDataRequest(): void {
  failData = true;
}
function failNextSuppliersRequest(): void {
  failSuppliers = true;
}

function answer<T>(ms: number, kind: 'data' | 'suppliers', work: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (kind === 'data' && failData) {
        failData = false;
        reject(new Error('The inventory service did not answer'));
        return;
      }
      if (kind === 'suppliers' && failSuppliers) {
        failSuppliers = false;
        reject(new Error('The suppliers service did not answer'));
        return;
      }
      try {
        resolve(work());
      } catch (error) {
        reject(error);
      }
    }, ms);
  });
}

const copy = (item: Item): Item => ({ ...item });

// Mock API: the whole inventory, after 300 ms.
function fetchItems(): Promise<Item[]> {
  return answer(300, 'data', () => serverItems.map(copy));
}

// Mock API: every supplier, after 400 ms.
function fetchSuppliers(): Promise<Supplier[]> {
  return answer(400, 'suppliers', () => serverSuppliers.map((supplier) => ({ ...supplier })));
}

// Mock API: stores a new item and answers with it, its id given by the server, after 300 ms.
function createItem(input: { name: string; quantity: number; supplierId: string }): Promise<Item> {
  return answer(300, 'data', () => {
    const item: Item = { id: `i${nextServerId}`, ...input };
    nextServerId += 1;
    serverItems.push(item);
    return copy(item);
  });
}

// Mock API: changes an item's quantity and answers with the item, after 300 ms.
function updateItem(id: string, quantity: number): Promise<Item> {
  return answer(300, 'data', () => {
    const item = serverItems.find((candidate) => candidate.id === id);
    if (!item) throw new Error(`No item with id ${id}`);
    item.quantity = quantity;
    return copy(item);
  });
}

// Mock API: removes an item, after 300 ms.
function deleteItem(id: string): Promise<void> {
  return answer(300, 'data', () => {
    const index = serverItems.findIndex((candidate) => candidate.id === id);
    if (index === -1) throw new Error(`No item with id ${id}`);
    serverItems.splice(index, 1);
  });
}
type Status = 'idle' | 'loading' | 'saving' | 'load-error' | 'save-error';

const STATUS_TEXT: Record<Status, string> = {
  idle: '',
  loading: 'Loading inventory…',
  saving: 'Saving…',
  'load-error': 'Could not load the inventory. Try again.',
  'save-error': 'Could not save the change. Try again.',
};

const QUANTITY_PATTERN = /^\d+$/;
const QUANTITY_ERROR = 'Enter a whole quantity from 0 to 9999.';

function parseQuantity(text: string): number | null {
  const value = text.trim();
  if (!QUANTITY_PATTERN.test(value)) return null;
  const quantity = Number(value);
  return quantity <= 9999 ? quantity : null;
}

type ItemRowProps = {
  item: Item;
  supplierName: string;
  editing: boolean;
  busy: boolean;
  onEdit: (id: string) => void;
  onSave: (id: string, quantity: number) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
};

function ItemRow({ item, supplierName, editing, busy, onEdit, onSave, onCancel, onDelete }: ItemRowProps) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  // Every opening starts from the saved quantity, also after another row's Edit closed this one.
  useEffect(() => {
    if (editing) {
      setDraft(String(item.quantity));
      setError('');
    }
  }, [editing, item.quantity]);

  function save() {
    if (busy) return;
    const quantity = parseQuantity(draft);
    if (quantity === null) {
      setError(QUANTITY_ERROR);
      return;
    }
    setError('');
    onSave(item.id, quantity);
  }

  return (
    <tr className="item" data-id={item.id}>
      <td className="name">{item.name}</td>
      <td className="quantity">
        {editing ? (
          <>
            <input
              className="edit-quantity"
              aria-label={`Quantity of ${item.name}`}
              inputMode="numeric"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') save();
                if (event.key === 'Escape') onCancel();
              }}
            />
            {error && <p className="edit-error">{error}</p>}
          </>
        ) : (
          item.quantity
        )}
      </td>
      <td className="supplier">{supplierName}</td>
      <td className="actions">
        {editing ? (
          <>
            <button type="button" aria-label={`Save ${item.name}`} disabled={busy} onClick={save}>
              Save
            </button>
            <button type="button" aria-label={`Cancel ${item.name}`} onClick={onCancel}>
              Cancel
            </button>
          </>
        ) : (
          <button type="button" aria-label={`Edit ${item.name}`} onClick={() => onEdit(item.id)}>
            Edit
          </button>
        )}
        <button type="button" aria-label={`Delete ${item.name}`} disabled={busy} onClick={() => onDelete(item.id)}>
          Delete
        </button>
      </td>
    </tr>
  );
}

type FormErrors = { name?: string; quantity?: string };

export default function App() {
  const [items, setItems] = useState<Item[]>(LOCAL_ITEMS);
  const [suppliers, setSuppliers] = useState<Supplier[] | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [supplierId, setSupplierId] = useState(SUPPLIER_IDS[0]);
  const [errors, setErrors] = useState<FormErrors>({});

  const busy = status === 'loading' || status === 'saving';

  // The join: one lookup from supplier id to name, rebuilt only when the suppliers change.
  const supplierNames = useMemo(() => new Map((suppliers ?? []).map((supplier) => [supplier.id, supplier.name])), [suppliers]);
  const shown = filter ? items.filter((item) => item.supplierId === filter) : items;
  const total = items.reduce((sum, item) => sum + item.quantity, 0);

  async function load() {
    setStatus('loading');
    try {
      // The two answers are independent, so they load together; the table changes only when both arrived.
      const [loadedItems, loadedSuppliers] = await Promise.all([fetchItems(), fetchSuppliers()]);
      setItems(loadedItems);
      setSuppliers(loadedSuppliers);
      setEditingId((current) => (loadedItems.some((item) => item.id === current) ? current : null));
      setStatus('idle');
    } catch {
      setStatus('load-error');
    }
  }

  async function addItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const found: FormErrors = {};
    const trimmed = name.trim();
    if (!trimmed) found.name = 'Enter a name.';
    const parsed = parseQuantity(quantity);
    if (parsed === null) found.quantity = QUANTITY_ERROR;
    setErrors(found);
    if (found.name || parsed === null) return;
    setStatus('saving');
    const draft: Item = { id: 'draft', name: trimmed, quantity: parsed, supplierId };
    setItems((current) => [...current, draft]);
    try {
      const created = await createItem({ name: trimmed, quantity: parsed, supplierId });
      setItems((current) => current.map((item) => (item.id === 'draft' ? created : item)));
      setName('');
      setQuantity('');
      setSupplierId(SUPPLIER_IDS[0]);
      setStatus('idle');
    } catch {
      setStatus('save-error');
    }
  }

  async function saveQuantity(id: string, value: number) {
    setStatus('saving');
    try {
      const updated = await updateItem(id, value);
      setItems((current) => current.map((item) => (item.id === id ? updated : item)));
      setEditingId(null);
      setStatus('idle');
    } catch {
      setStatus('save-error');
    }
  }

  async function removeItem(id: string) {
    setStatus('saving');
    try {
      await deleteItem(id);
      setItems((current) => current.filter((item) => item.id !== id));
      setEditingId((current) => (current === id ? null : current));
      setStatus('idle');
    } catch {
      setStatus('save-error');
    }
  }

  return (
    <main className="inventory-app">
      <h1>Inventory</h1>
      <div className="mock-controls">
        <button type="button" className="fail-data" onClick={failNextDataRequest}>
          Fail the next data request
        </button>
        <button type="button" className="fail-suppliers" onClick={failNextSuppliersRequest}>
          Fail the next suppliers request
        </button>
      </div>

      <div className="toolbar">
        <button type="button" className="load-items" disabled={busy} onClick={load}>
          Load inventory
        </button>
        <label>
          Supplier
          <select className="supplier-filter" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="">All suppliers</option>
            {(suppliers ?? []).map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </label>
        <p className="status">{STATUS_TEXT[status]}</p>
      </div>

      <form className="add-item" noValidate onSubmit={addItem}>
        <label>
          Name
          <input className="item-name" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        {errors.name && <p className="name-error">{errors.name}</p>}
        <label>
          Quantity
          <input className="item-quantity" inputMode="numeric" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
        </label>
        {errors.quantity && <p className="quantity-error">{errors.quantity}</p>}
        <label>
          Supplier
          <select className="item-supplier" value={supplierId} onChange={(event) => setSupplierId(event.target.value)}>
            {SUPPLIER_IDS.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={busy}>
          Add item
        </button>
      </form>

      <p className="item-count">{items.length} items</p>
      <p className="total-quantity">{total} units</p>
      <table className="inventory">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Quantity</th>
            <th scope="col">Supplier</th>
            <th scope="col">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              supplierName={suppliers ? supplierNames.get(item.supplierId) ?? 'Unknown supplier' : ''}
              editing={editingId === item.id}
              busy={busy}
              onEdit={setEditingId}
              onSave={saveQuantity}
              onCancel={() => setEditingId(null)}
              onDelete={removeItem}
            />
          ))}
        </tbody>
      </table>
    </main>
  );
}
