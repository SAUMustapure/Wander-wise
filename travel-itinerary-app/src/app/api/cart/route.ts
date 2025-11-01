import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import pool from "@/lib/db";

async function getUserIdByEmail(email: string) {
  const [rows] = await pool.query("SELECT user_id FROM Users WHERE Gmail = ?", [email]);
  return (rows as any)[0]?.user_id as number | undefined;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const user_id = await getUserIdByEmail(session.user.email);
  if (!user_id) return NextResponse.json({ message: "User not found" }, { status: 404 });

  // Ensure cart exists
  let [carts] = await pool.query("SELECT cart_id FROM CART WHERE user_id = ?", [user_id]);
  if (!(carts as any[])[0]) {
    await pool.query("INSERT INTO CART (user_id) VALUES (?)", [user_id]);
    [carts] = await pool.query("SELECT cart_id FROM CART WHERE user_id = ?", [user_id]);
  }

  const [rows] = await pool.query(
    `SELECT 
       ci.id,
       t.trip_id,
       t.start_date,
       t.end_date,
       (
         COALESCE((SELECT SUM(price) FROM FLIGHT f WHERE f.trip_id = t.trip_id), 0) +
         COALESCE((
           SELECT SUM(h.price_per_night * GREATEST(DATEDIFF(h.check_out_date, h.check_in_date), 1))
           FROM HOTELS h WHERE h.Trip_ID = t.trip_id
         ), 0) +
         COALESCE((SELECT SUM(a.price) FROM ACTIVITY a WHERE a.trip_id = t.trip_id), 0)
       ) AS total_cost
     FROM CART c
     JOIN CART_ITEM ci ON c.cart_id = ci.cart_id
     JOIN TRIP t ON ci.trip_id = t.trip_id
     WHERE c.user_id = ?
     ORDER BY ci.added_at DESC`,
    [user_id]
  );
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const user_id = await getUserIdByEmail(session.user.email);
  if (!user_id) return NextResponse.json({ message: "User not found" }, { status: 404 });
  const body = await request.json();
  const trip_id = body?.trip_id;
  if (!trip_id) return NextResponse.json({ message: "trip_id required" }, { status: 400 });

  // Ensure cart exists and get id
  let [carts] = await pool.query("SELECT cart_id FROM CART WHERE user_id = ?", [user_id]);
  if (!(carts as any[])[0]) {
    await pool.query("INSERT INTO CART (user_id) VALUES (?)", [user_id]);
    [carts] = await pool.query("SELECT cart_id FROM CART WHERE user_id = ?", [user_id]);
  }
  const cart_id = (carts as any)[0]?.cart_id;
  if (!cart_id) return NextResponse.json({ message: "Cart error" }, { status: 500 });

  await pool.query("INSERT INTO CART_ITEM (cart_id, trip_id) VALUES (?, ?)", [cart_id, trip_id]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const id = body?.id;
  if (!id) return NextResponse.json({ message: "id required" }, { status: 400 });
  await pool.query("DELETE FROM CART_ITEM WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
