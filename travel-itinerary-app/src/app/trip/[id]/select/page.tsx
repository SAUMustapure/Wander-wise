"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Trip = {
  trip_id: number;
  destination: string;
  start_date: string;
  end_date: string;
  total_cost: string;
};

export default function TripSelectPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Selections
  const [selectedFlights, setSelectedFlights] = useState<any[]>([]);
  const [selectedHotels, setSelectedHotels] = useState<any[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/trip/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load trip");
        setTrip(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  const mock = useMemo(() => {
    const dest = trip?.destination || "Destination";
    return {
      flights: [
        {
          flight_no: "WW101",
          airline_name: "Wander Air",
          dept_airport: "Origin Intl",
          arr_airport: `${dest} Intl`,
          dept_date_time: `${trip?.start_date || "2025-01-01"} 09:00:00`,
          arr_date_time: `${trip?.start_date || "2025-01-01"} 12:00:00`,
          seat_class: "Economy",
          price: 199.99,
        },
        {
          flight_no: "WW202",
          airline_name: "Sky Breeze",
          dept_airport: "Origin Intl",
          arr_airport: `${dest} Intl`,
          dept_date_time: `${trip?.start_date || "2025-01-01"} 18:00:00`,
          arr_date_time: `${trip?.start_date || "2025-01-01"} 21:00:00`,
          seat_class: "Economy",
          price: 229.49,
        },
      ],
      hotels: [
        {
          Hotel_name: `${dest} Grand Hotel`,
          price_per_night: 120.0,
          check_in_date: trip?.start_date || "2025-01-01",
          check_out_date: trip?.end_date || "2025-01-05",
          no_of_guests: 2,
          Rating: 4.5,
          amenities: "WiFi, Pool, Spa",
        },
        {
          Hotel_name: `${dest} Boutique Stay`,
          price_per_night: 90.0,
          check_in_date: trip?.start_date || "2025-01-01",
          check_out_date: trip?.end_date || "2025-01-05",
          no_of_guests: 2,
          Rating: 4.2,
          amenities: "WiFi, Breakfast",
        },
      ],
      activities: [
        { activity_name: "Go-karting", price: 30.0, duration: "2h", scheduled_date: trip?.start_date || "2025-01-02" },
        { activity_name: "Horse riding", price: 45.0, duration: "3h", scheduled_date: trip?.start_date || "2025-01-03" },
        { activity_name: "Paintball", price: 25.0, duration: "2h", scheduled_date: trip?.start_date || "2025-01-04" },
      ],
    };
  }, [trip]);

  function toggle(arr: any[], set: (v: any[]) => void, item: any) {
    const exists = arr.find((x: any) => JSON.stringify(x) === JSON.stringify(item));
    if (exists) set(arr.filter((x) => JSON.stringify(x) !== JSON.stringify(item)));
    else set([...arr, item]);
  }

  async function persistSelections(action: "wishlist" | "cart") {
    if (selectedFlights.length + selectedHotels.length + selectedActivities.length === 0) {
      setError("Select at least one component (flight, hotel, or activity)");
      return;
    }
    setError(null);
    try {
      // Persist components
      const res = await fetch(`/api/trip/${id}/components`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flights: selectedFlights, hotels: selectedHotels, activities: selectedActivities }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save components");

      if (action === "wishlist") {
        await fetch(`/api/wishlist`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trip_id: id }) });
        router.push("/wishlist");
      } else {
        await fetch(`/api/cart`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trip_id: id }) });
        router.push("/cart");
      }
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    }
  }

  if (loading) return <div className="px-6 py-10">Loading...</div>;
  if (error) return <div className="px-6 py-10 text-red-400">{error}</div>;
  if (!trip) return null;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Build your trip to {trip.destination}</h1>
        <p className="text-white/70">{trip.start_date} → {trip.end_date}</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        {/* Flights */}
        <section className="card p-5">
          <h2 className="text-lg font-semibold mb-3">Flights</h2>
          <ul className="space-y-3">
            {mock.flights.map((f, i) => (
              <li key={i} className="flex items-start gap-3">
                <input type="checkbox" className="mt-1" onChange={() => toggle(selectedFlights, setSelectedFlights, f)} />
                <div>
                  <div className="font-medium">{f.airline_name} · {f.flight_no}</div>
                  <div className="text-sm text-white/70">{f.dept_airport} → {f.arr_airport}</div>
                  <div className="text-sm text-white/70">{f.dept_date_time} → {f.arr_date_time}</div>
                  <div className="text-sm text-sky-300">${f.price}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Hotels */}
        <section className="card p-5">
          <h2 className="text-lg font-semibold mb-3">Hotels</h2>
          <ul className="space-y-3">
            {mock.hotels.map((h, i) => (
              <li key={i} className="flex items-start gap-3">
                <input type="checkbox" className="mt-1" onChange={() => toggle(selectedHotels, setSelectedHotels, h)} />
                <div>
                  <div className="font-medium">{h.Hotel_name}</div>
                  <div className="text-sm text-white/70">{h.amenities}</div>
                  <div className="text-sm text-white/70">{h.check_in_date} → {h.check_out_date}</div>
                  <div className="text-sm text-sky-300">${h.price_per_night}/night</div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Activities */}
        <section className="card p-5">
          <h2 className="text-lg font-semibold mb-3">Activities</h2>
          <ul className="space-y-3">
            {mock.activities.map((a, i) => (
              <li key={i} className="flex items-start gap-3">
                <input type="checkbox" className="mt-1" onChange={() => toggle(selectedActivities, setSelectedActivities, a)} />
                <div>
                  <div className="font-medium">{a.activity_name}</div>
                  <div className="text-sm text-white/70">{a.duration}</div>
                  <div className="text-sm text-sky-300">${a.price}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="flex gap-3">
        <button className="btn-outline" onClick={() => persistSelections("wishlist")}>Save to Wishlist</button>
        <button className="btn-primary" onClick={() => persistSelections("cart")}>Add to Cart → Checkout</button>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
