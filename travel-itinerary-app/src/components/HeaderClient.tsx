"use client";
import Link from "next/link";
import type { Session } from "next-auth";

interface HeaderClientProps {
  session: Session | null;
  name: string | null;
}

export default function HeaderClient({ session, name }: HeaderClientProps) {
  return (
    <>
      <Link href="/" className="text-lg font-semibold tracking-wide">
        <span className="text-sky-300">Wander</span>
        <span className="text-violet-400">Wise</span>
      </Link>

      <nav className="flex items-center gap-3">
        {session ? (
          <>
            {name && <span className="hidden sm:inline text-white/80">Hello {name}!</span>}
            <Link className="btn-outline" href="/dashboard">Dashboard</Link>
            <Link className="btn-outline" href="/wishlist">Wishlist</Link>
            <Link className="btn-outline" href="/cart">Cart</Link>
            <Link className="btn-primary" href="/api/auth/signout">Logout</Link>
          </>
        ) : (
          <>
            <Link className="btn-outline" href="/auth/sign-in">Sign In</Link>
            <Link className="btn-primary" href="/auth/sign-up">Sign Up</Link>
          </>
        )}
      </nav>
    </>
  );
}
