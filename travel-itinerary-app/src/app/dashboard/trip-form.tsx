"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function NewTripForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const destination = String(form.get("destination") || "").trim();
    const start_date = String(form.get("start_date") || "");
    const end_date = String(form.get("end_date") || "");

    if (!destination || !start_date || !end_date) {
      setError("Please enter destination and dates.");
      setLoading(false);
      return;
    }

    if (new Date(end_date) < new Date(start_date)) {
      setError("End date must be on or after start date.");
      setLoading(false);
      return;
    }

    try {
      await new Promise((resolve) => setTimeout(resolve, 800)); // fake delay
      router.push(`/trip/new/select`);
    } catch (err) {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid sm:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm mb-1" htmlFor="destination">
          Destination
        </label>
        <input
          id="destination"
          name="destination"
          placeholder="Paris, France"
          className="w-full rounded-md border border-gray-700 bg-gray-800 p-2 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm mb-1" htmlFor="start_date">
          Start Date
        </label>
        <input
          id="start_date"
          name="start_date"
          type="date"
          className="w-full rounded-md border border-gray-700 bg-gray-800 p-2 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm mb-1" htmlFor="end_date">
          End Date
        </label>
        <input
          id="end_date"
          name="end_date"
          type="date"
          className="w-full rounded-md border border-gray-700 bg-gray-800 p-2 outline-none"
        />
      </div>

      <div className="sm:col-span-3 flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-70"
        >
          {loading ? "Creating..." : "Next"}
        </button>

        {error && <span className="text-sm text-red-400 self-center">{error}</span>}
      </div>
    </form>
  );
}
