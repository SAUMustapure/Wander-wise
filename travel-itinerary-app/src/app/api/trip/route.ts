import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import pool from "@/lib/db";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const { destination, start_date, end_date } = body || {};
    if (!destination || !start_date || !end_date) return NextResponse.json({ message: "Missing destination or dates" }, { status: 400 });

    // Find user id by email
    const [users] = await pool.query("SELECT user_id FROM Users WHERE Gmail = ?", [session.user.email]);
    const user_id = (users as any)[0]?.user_id;
    if (!user_id) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const [result]: any = await pool.query(
      "INSERT INTO TRIP (user_id, destination, start_date, end_date) VALUES (?, ?, ?, ?)",
      [user_id, destination, start_date, end_date]
    );
    const trip_id = result.insertId;
    return NextResponse.json({ trip_id });
  } catch (e: any) {
    return NextResponse.json({ message: e?.message || "Server error" }, { status: 500 });
  }
}
