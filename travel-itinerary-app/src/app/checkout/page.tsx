"use client";

import { useState } from "react";

export default function CheckoutPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function pay() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Payment failed");
      setMessage("Payment successful. Your trips are booked!");
    } catch (e: any) {
      setMessage(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[60vh] px-6 py-10 max-w-xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <p className="text-gray-600">This is a mock payment. Clicking Pay will clear your cart.</p>
      <button onClick={pay} disabled={loading} className="rounded-md bg-blue-600 text-white px-5 py-2.5 disabled:opacity-70">
        {loading ? "Processing..." : "Pay"}
      </button>
      {message && <p className="text-sm">{message}</p>}
    </div>
  );
}
