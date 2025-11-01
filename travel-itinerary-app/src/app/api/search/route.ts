// app/api/search/route.ts
import { NextResponse } from "next/server";
import mysql from "mysql2/promise";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "";

  const db = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "your_password",
    database: "WanderWise1",
  });

  const [rows] = await db.execute(
    `
    SELECT 
      name AS name,
      category AS category,
      location AS location,
      price AS price
    FROM SEARCH_VIEW
    WHERE name LIKE ? OR location LIKE ?
    ORDER BY category, price ASC
    LIMIT 30
    `,
    [`%${query}%`, `%${query}%`]
  );

  await db.end();
  return NextResponse.json(rows);
}
