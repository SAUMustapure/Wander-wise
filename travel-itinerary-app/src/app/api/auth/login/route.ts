import { NextResponse } from "next/server";
import mysql from "mysql2/promise";
import crypto from "crypto";

// Create database connection
const db = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "yourpassword",
  database: "WanderWise1",
});

// Simple encryption setup
const ALGORITHM = "aes-256-cbc";
const SECRET_KEY = "wanderwise-secret-key-123"; // Must be 32 chars
const IV = Buffer.alloc(16, 0);

// Encrypt function (for signup)
function encrypt(text: string) {
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(SECRET_KEY), IV);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted;
}

// Decrypt function
function decrypt(text: string) {
  const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(SECRET_KEY), IV);
  let decrypted = decipher.update(text, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const [rows]: any = await db.execute("SELECT * FROM Users WHERE Gmail = ?", [email]);

    if (rows.length === 0) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    const user = rows[0];
    const decryptedPassword = decrypt(user.Password);

    if (decryptedPassword === password) {
      return NextResponse.json({ success: true, message: "Login successful" });
    } else {
      return NextResponse.json({ success: false, message: "Invalid password" }, { status: 401 });
    }
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
