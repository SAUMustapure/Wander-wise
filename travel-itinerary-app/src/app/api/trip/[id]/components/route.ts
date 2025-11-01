import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import pool from "@/lib/db";

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const trip_id = Number(id);
  if (!trip_id) return NextResponse.json({ message: "Invalid trip id" }, { status: 400 });

  try {
    const body = await request.json();
    const flights = (body?.flights || []) as any[];
    const hotels = (body?.hotels || []) as any[];
    const activities = (body?.activities || []) as any[];

    // Insert flights
    for (const f of flights) {
      await pool.query(
        `INSERT INTO FLIGHT (flight_no, airline_name, dept_airport, arr_airport, dept_date_time, arr_date_time, seat_class, price, trip_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          f.flight_no,
          f.airline_name,
          f.dept_airport,
          f.arr_airport,
          f.dept_date_time,
          f.arr_date_time,
          f.seat_class || 'Economy',
          Number(f.price || 0),
          trip_id,
        ]
      );
    }

    // Insert hotels
    for (const h of hotels) {
      await pool.query(
        `INSERT INTO HOTELS (Hotel_name, price_per_night, no_of_guests, check_in_date, check_out_date, Trip_ID, amenities, Rating)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          h.Hotel_name,
          Number(h.price_per_night || 0),
          Number(h.no_of_guests || 1),
          h.check_in_date,
          h.check_out_date,
          trip_id,
          h.amenities || null,
          h.Rating || null,
        ]
      );
    }

    // Insert activities
    for (const a of activities) {
      await pool.query(
        `INSERT INTO ACTIVITY (trip_id, activity_name, price, duration, scheduled_date)
         VALUES (?, ?, ?, ?, ?)`,
        [trip_id, a.activity_name, Number(a.price || 0), a.duration || null, a.scheduled_date || null]
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ message: e?.message || "Server error" }, { status: 500 });
  }
}
