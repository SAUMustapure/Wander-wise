"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type CartItem = {
  id: number;
  trip_id: number;
  start_date: string;
  end_date: string;
  total_cost: string;
};

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load cart");
      setItems(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id: number) {
    const res = await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) load();
  }

  const total = items.reduce((sum, it) => sum + Number(it.total_cost || 0), 0);

  return (
    <div className="min-h-[70vh] px-6 py-10 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Cart</h1>
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      <ul className="space-y-3 mb-6">
        {items.map((it) => (
          <li key={it.id} className="border rounded-md p-4 flex items-center justify-between">
            <div>
              <div className="font-medium">Trip #{it.trip_id}</div>
              <div className="text-sm text-gray-600">{it.start_date} → {it.end_date} · ${it.total_cost}</div>
            </div>
            <button onClick={() => remove(it.id)} className="rounded-md border px-3 py-1.5">Remove</button>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between">
        <div className="text-lg font-medium">Total: ${total.toFixed(2)}</div>
        <button onClick={() => router.push("/checkout") } className="rounded-md bg-blue-600 text-white px-5 py-2.5" disabled={items.length === 0}>Proceed to Checkout</button>
      </div>
    </div>
  );
}
