import { NextResponse } from "next/server";
import { auth } from "@/auth";
import pool from "@/lib/db";

export async function POST() {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  try {
    const [users] = await pool.query("SELECT user_id FROM Users WHERE Gmail = ?", [session.user.email]);
    const user_id = (users as any)[0]?.user_id;
    if (!user_id) return NextResponse.json({ message: "User not found" }, { status: 404 });

    // Clear cart items to simulate successful payment/booking
    const [carts] = await pool.query("SELECT cart_id FROM CART WHERE user_id = ?", [user_id]);
    const cart_id = (carts as any)[0]?.cart_id;
    if (cart_id) {
      await pool.query("DELETE FROM CART_ITEM WHERE cart_id = ?", [cart_id]);
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ message: e?.message || "Server error" }, { status: 500 });
  }
}
