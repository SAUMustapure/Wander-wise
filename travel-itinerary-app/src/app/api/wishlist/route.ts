import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import pool from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const [users] = await pool.query("SELECT user_id FROM Users WHERE Gmail = ?", [session.user.email]);
  const user_id = (users as any)[0]?.user_id;
  const [rows] = await pool.query(
    `SELECT w.wishlist_id, t.trip_id, t.start_date, t.end_date, t.total_cost
     FROM WISHLIST w JOIN TRIP t ON w.trip_id = t.trip_id
     WHERE w.user_id = ? ORDER BY w.created_at DESC`,
    [user_id]
  );
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const trip_id = body?.trip_id;
  if (!trip_id) return NextResponse.json({ message: "trip_id required" }, { status: 400 });
  const [users] = await pool.query("SELECT user_id FROM Users WHERE Gmail = ?", [session.user.email]);
  const user_id = (users as any)[0]?.user_id;
  await pool.query("INSERT INTO WISHLIST (user_id, trip_id) VALUES (?, ?)", [user_id, trip_id]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const wishlist_id = body?.wishlist_id;
  if (!wishlist_id) return NextResponse.json({ message: "wishlist_id required" }, { status: 400 });
  await pool.query("DELETE FROM WISHLIST WHERE wishlist_id = ?", [wishlist_id]);
  return NextResponse.json({ ok: true });
}
