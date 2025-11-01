"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // fake delay to simulate network call
    await new Promise((r) => setTimeout(r, 800));

    // temporarily skip real signup and redirect
    router.push("/dashboard");
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-2xl font-semibold text-center">Sign Up</h1>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm" htmlFor="firstName">First name</label>
              <input id="firstName" name="firstName" className="w-full rounded-md border p-2 outline-none text-black" required />
            </div>
            <div className="space-y-2">
              <label className="block text-sm" htmlFor="lastName">Last name</label>
              <input id="lastName" name="lastName" className="w-full rounded-md border p-2 outline-none text-black" required />
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-sm" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="w-full rounded-md border p-2 outline-none text-black" required />
          </div>
          <div className="space-y-2">
            <label className="block text-sm" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className="w-full rounded-md border p-2 outline-none text-black" required />
          </div>
          <button disabled={loading} type="submit" className="w-full rounded-md bg-blue-600 text-white py-2 disabled:opacity-70">
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>
        <p className="text-center text-sm">
          Already have an account? <a className="text-blue-600" href="/auth/sign-in">Sign In</a>
        </p>
      </div>
    </div>
  );
}
