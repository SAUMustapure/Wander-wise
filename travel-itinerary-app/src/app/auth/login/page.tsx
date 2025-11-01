"use client";

import { FormEvent, useState } from "react";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.success) {
        window.location.href = "/dashboard"; // redirect to dashboard
      } else {
        setError(data.message || "Invalid email or password");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-md card p-6">
        <h1 className="text-2xl font-semibold text-center mb-2">
          Welcome Back
        </h1>
        <p className="text-center text-white/70 mb-6">
          Login to continue your journey
        </p>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <label className="block text-sm" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              className="w-full rounded-md border border-white/10 bg-transparent p-2 outline-none"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              className="w-full rounded-md border border-white/10 bg-transparent p-2 outline-none"
              required
            />
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full btn-primary disabled:opacity-70"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          {error && (
            <p className="text-sm text-red-400 text-center mt-2">{error}</p>
          )}
        </form>

        <p className="text-center text-sm mt-4">
          Don’t have an account?{" "}
          <a className="text-sky-300 hover:underline" href="/auth/sign-up">
            Sign Up
          </a>
        </p>
      </div>
    </div>
  );
}
