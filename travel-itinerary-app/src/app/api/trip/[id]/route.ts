import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import pool from "@/lib/db";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const id = Number(params.id);
  if (!id) return NextResponse.json({ message: "Invalid id" }, { status: 400 });
  const [rows] = await pool.query(
    "SELECT trip_id, user_id, destination, start_date, end_date, total_cost FROM TRIP WHERE trip_id = ?",
    [id]
  );
  const trip = (rows as any[])[0];
  if (!trip) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(trip);
}
