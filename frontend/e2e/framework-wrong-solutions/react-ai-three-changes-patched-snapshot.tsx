// Wrong: a refusal still puts back the list from before the click; accepted orders are marked again later, so a waiting one goes back for a while.
import React, { useEffect, useRef, useState } from 'react';
import { fetchShift, markPacked, type Order } from './api';
import OrderRow from './OrderRow';
import './App.css';

export default function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refusals, setRefusals] = useState<Record<string, string>>({});
  const refused = useRef(new Set<string>());

  useEffect(() => {
    let ignore = false;
    fetchShift().then((shift) => {
      if (ignore) return;
      setOrders(shift.orders);
      setLoading(false);
    });
    return () => {
      ignore = true;
    };
  }, []);

  async function handlePacked(id: string) {
    const previousOrders = orders;
    refused.current.delete(id);
    const pack = (current: Order[]) => current.map((order) => (order.id === id ? { ...order, packed: true } : order));
    setOrders(pack);
    try {
      await markPacked(id);
      setOrders(pack);
    } catch (error) {
      refused.current.add(id);
      setOrders(previousOrders.map((order) => (refused.current.has(order.id) ? { ...order, packed: false } : order)));
      setRefusals((current) => ({ ...current, [id]: error instanceof Error ? error.message : 'Not saved.' }));
    }
  }

  const toPack = orders.filter((order) => !order.packed).length;

  return (
    <main className="desk">
      <header className="desk-header">
        <h1>Packing desk</h1>
        {!loading && <p className="to-pack">{toPack} to pack</p>}
      </header>
      {loading ? (
        <p className="status">Loading orders…</p>
      ) : (
        <ul className="orders">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} refusal={refusals[order.id]} onPacked={handlePacked} />
          ))}
        </ul>
      )}
    </main>
  );
}
