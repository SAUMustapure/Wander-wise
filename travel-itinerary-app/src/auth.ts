import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        if (!credentials?.email || !credentials?.password) return null;
        const [rows] = await pool.query(
          "SELECT user_id, F_name, L_name, Name, Gmail, PasswordHash FROM Users WHERE Gmail = ?",
          [credentials.email]
        );
        const users = rows as Array<{
          user_id: number;
          F_name: string;
          L_name: string;
          Name: string | null;
          Gmail: string;
          PasswordHash: string | null;
        }>;
        const user = users?.[0];
        if (!user || !user.PasswordHash) return null;
        const ok = await bcrypt.compare(credentials.password, user.PasswordHash);
        if (!ok) return null;
        return { id: String(user.user_id), name: user.Name ?? `${user.F_name} ${user.L_name}`, email: user.Gmail };
      },
    }),
  ],
});
