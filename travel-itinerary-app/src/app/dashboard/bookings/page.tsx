import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import db from "@/lib/db"; // ✅ uses your mysql2 pool
import Link from "next/link";

export default async function BookingsPage() {
  const session = await getServerSession(authOptions);

  // 🔹 Redirect or warn if not logged in
  if (!session || !session.user?.email) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
        <p className="text-xl text-gray-300 mb-4">
          You must be signed in to view your bookings.
        </p>
        <Link
          href="/login"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  const userEmail = session.user.email;

  // 🔹 Fetch trips belonging to the user
  let trips: any[] = [];
  try {
    const [rows] = await db.query(
      `
      SELECT id, destination, start_date, end_date, budget
      FROM trips
      WHERE user_email = ?
      ORDER BY created_at DESC
      `,
      [userEmail]
    );
    trips = rows as any[];
  } catch (err) {
    console.error("Error fetching trips:", err);
  }

  return (
    <div className="min-h-[70vh] px-6 py-10 max-w-5xl mx-auto space-y-8">
      <h1 className="text-3xl font-semibold mb-4">Your Bookings</h1>

      {trips.length === 0 ? (
        <p className="text-gray-400">
          You haven’t booked any trips yet.
          <Link href="/dashboard" className="text-blue-400 hover:underline ml-2">
            Start planning now →
          </Link>
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {trips.map((trip) => (
            <div
              key={trip.id}
              className="p-4 bg-gray-900 border border-gray-700 rounded-lg hover:scale-[1.02] transition"
            >
              <h3 className="text-lg font-semibold">{trip.destination}</h3>
              <p className="text-sm text-gray-400">
                {trip.start_date
                  ? `${new Date(trip.start_date).toLocaleDateString()} → ${new Date(
                      trip.end_date
                    ).toLocaleDateString()}`
                  : "Dates not set"}
              </p>
              <p className="mt-1 text-blue-400 font-medium">
                Budget: ${trip.budget?.toFixed(2) ?? "N/A"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
