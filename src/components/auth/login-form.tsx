"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import AuthShell from "@/components/auth/auth-shell";
import PasswordInput from "@/components/auth/password-input";
import { loginSchema } from "@/lib/validations/auth.schema";
import { getSafeCallbackUrl } from "@/lib/format";

export default function LoginForm() {
  const router = useRouter();
  const { update: updateSession } = useSession();
  const searchParams = useSearchParams();
  const callbackParam =
    searchParams.get("callbackUrl") || searchParams.get("redirect");
  const redirectTarget = getSafeCallbackUrl(callbackParam, "/orders");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: flat.email?.[0],
        password: flat.password?.[0],
      });
      return;
    }

    setLoading(true);
    const res = await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });

    if (res?.error) {
      setLoading(false);
      setError("Invalid email or password.");
      return;
    }

    await updateSession();
    router.push(redirectTarget);
    router.refresh();
  }

  return (
    <AuthShell
      mode="login"
      title="Welcome back"
      subtitle="Sign in to access your orders, wishlist, and checkout"
      redirect={callbackParam}
    >
      {callbackParam && !error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
          <span>Please sign in to continue to {redirectTarget}.</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-medium text-coffee-800">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            disabled={loading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            className="w-full rounded-xl border border-coffee-300 bg-white px-3.5 py-2.5 text-sm text-coffee-950 focus:outline-none focus:ring-2 focus:border-coffee-700 focus:ring-coffee-700/20"
          />
          {fieldErrors.email && (
            <p id="login-email-error" className="text-xs text-red-600 font-medium">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          error={fieldErrors.password}
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-sm font-semibold shadow-xs transition disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="pt-2 border-t border-coffee-100 text-center text-sm text-stone-500">
        Don&apos;t have an account?{" "}
        <Link
          href={
            callbackParam
              ? `/register?callbackUrl=${encodeURIComponent(callbackParam)}`
              : "/register"
          }
          className="font-semibold text-coffee-700 hover:underline"
        >
          Create one
        </Link>
      </div>
    </AuthShell>
  );
}
