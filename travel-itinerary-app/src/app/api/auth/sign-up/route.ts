import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, password } = body || {};

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    // Check existing user
    const [existingRows] = await pool.query("SELECT user_id FROM Users WHERE Gmail = ?", [email]);
    const existing = (existingRows as any[])[0];
    if (existing) {
      return NextResponse.json({ message: "Email already in use" }, { status: 409 });
    }

    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO Users (F_name, L_name, Gmail, PasswordHash) VALUES (?, ?, ?, ?)",
      [firstName, lastName, email, hash]
    );

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: err?.message || "Server error" }, { status: 500 });
  }
}
