"use client";

import { useEffect, useState } from "react";

type WishlistItem = {
  wishlist_id: number;
  trip_id: number;
  start_date: string;
  end_date: string;
  total_cost: string;
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/wishlist");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load wishlist");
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

  async function addToCart(trip_id: number) {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trip_id }),
    });
    if (res.ok) alert("Added to cart");
  }

  async function remove(wishlist_id: number) {
    const res = await fetch("/api/wishlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wishlist_id }),
    });
    if (res.ok) load();
  }

  return (
    <div className="min-h-[70vh] px-6 py-10 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Wishlist</h1>
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      <ul className="space-y-3">
        {items.map((it) => (
          <li key={it.wishlist_id} className="border rounded-md p-4 flex items-center justify-between">
            <div>
              <div className="font-medium">Trip #{it.trip_id}</div>
              <div className="text-sm text-gray-600">{it.start_date} → {it.end_date} · ${it.total_cost}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => addToCart(it.trip_id)} className="rounded-md border px-3 py-1.5">Add to Cart</button>
              <button onClick={() => remove(it.wishlist_id)} className="rounded-md border px-3 py-1.5">Remove</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
