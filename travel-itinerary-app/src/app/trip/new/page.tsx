"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewTripPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const start_date = String(form.get("start_date") || "");
    const end_date = String(form.get("end_date") || "");

    try {
      const res = await fetch("/api/trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start_date, end_date }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create trip");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[70vh] px-6 py-10 max-w-xl mx-auto">
      <h1 className="text-2xl font-semibold mb-6">Create a Trip</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm" htmlFor="start_date">Start date</label>
          <input id="start_date" name="start_date" type="date" required className="w-full rounded-md border p-2" />
        </div>
        <div className="space-y-2">
          <label className="block text-sm" htmlFor="end_date">End date</label>
          <input id="end_date" name="end_date" type="date" required className="w-full rounded-md border p-2" />
        </div>
        <p className="text-sm text-gray-600">Add flights, hotels, and activities after creating the trip.</p>
        <button disabled={loading} className="rounded-md bg-blue-600 text-white px-5 py-2.5 disabled:opacity-70">{loading ? "Creating..." : "Create Trip"}</button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    </div>
  );
}
