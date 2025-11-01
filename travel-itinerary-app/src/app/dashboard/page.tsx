"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import NewTripForm from "./trip-form";

interface SearchResult {
  name: string;
  category: string;
  location: string;
  price: number;
}

export default function DashboardPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const name = "Traveler";

  const handleSearch = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data: SearchResult[] = await res.json();
      setResults(data);
    } catch (err) {
      console.error("Error fetching search results:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] px-6 py-10 max-w-5xl mx-auto space-y-8">
      {/* 🧭 Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Hello {name}!</h1>
        <div className="flex gap-3">
          <Link href="/wishlist" className="btn-outline">
            Wishlist
          </Link>
          <Link href="/cart" className="btn-outline">
            Cart
          </Link>
          {/* 🧳 Added View Bookings Button */}
          <Link href="/dashboard/bookings" className="btn-outline">
            View Your Bookings
          </Link>
        </div>
      </div>

      <p className="text-white/70">
        Find flights, hotels, or activities — or plan your next trip.
      </p>

      {/* 🔍 Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          placeholder="Search destinations, flights, or hotels..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full p-3 rounded-lg border border-gray-600 bg-gray-800 text-white"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {/* 📦 Search results */}
      {results.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {results.map((item, idx) => (
            <div
              key={idx}
              className="p-4 bg-gray-900 border border-gray-700 rounded-lg hover:scale-[1.02] transition"
            >
              <h3 className="text-lg font-semibold">{item.name}</h3>
              <p className="text-sm text-gray-400">
                {item.category} • {item.location}
              </p>
              <p className="mt-1 text-blue-400 font-medium">
                ${item.price.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ✈️ Make Your Own Trip */}
      <div className="pt-6 border-t border-gray-700">
        <h2 className="text-2xl font-semibold mb-3">Make Your Own Trip</h2>
        <NewTripForm />
      </div>
    </div>
  );
}
