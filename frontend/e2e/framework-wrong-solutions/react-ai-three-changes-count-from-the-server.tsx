// Wrong: the number of orders to pack is the server's again and stops matching the list after the first mark.
import React, { useEffect, useState } from 'react';
import { fetchShift, markPacked, type Order } from './api';
import OrderRow from './OrderRow';
import './App.css';

export default function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [toPack, setToPack] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refusals, setRefusals] = useState<Record<string, string>>({});

  useEffect(() => {
    let ignore = false;
    fetchShift().then((shift) => {
      if (ignore) return;
      setOrders(shift.orders);
      setToPack(shift.toPack);
      setLoading(false);
    });
    return () => {
      ignore = true;
    };
  }, []);

  async function handlePacked(id: string) {
    setOrders((current) => current.map((order) => (order.id === id ? { ...order, packed: true } : order)));
    try {
      await markPacked(id);
    } catch (error) {
      setOrders((current) => current.map((order) => (order.id === id ? { ...order, packed: false } : order)));
      setRefusals((current) => ({ ...current, [id]: error instanceof Error ? error.message : 'Not saved.' }));
    }
  }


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
