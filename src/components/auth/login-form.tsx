"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import AuthShell from "@/components/auth/auth-shell";
import PasswordInput from "@/components/auth/password-input";
import { loginSchema } from "@/lib/validations/auth.schema";
import { getSafeCallbackUrl } from "@/lib/format";

export default function LoginForm({
  googleEnabled = false,
}: {
  googleEnabled?: boolean;
}) {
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

  async function handleGoogleSignIn() {
    setError(null);
    if (!googleEnabled) {
      setError(
        "Google OAuth is not configured yet. Add AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET in .env.local."
      );
      return;
    }
    setLoading(true);
    await signIn("google", { callbackUrl: redirectTarget });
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

      <button
        type="button"
        disabled={loading}
        onClick={() => void handleGoogleSignIn()}
        className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-coffee-300 bg-white hover:bg-coffee-50 text-sm font-semibold text-coffee-900 shadow-2xs transition disabled:opacity-60 cursor-pointer"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.02v3.14C3.03 21.14 7.21 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.03 14.01A7.2 7.2 0 0 1 4.65 12c0-.7.13-1.38.38-2.01V6.85H1.02A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.02 5.15l4.01-3.14z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.79 0 3.4.62 4.67 1.82l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.03 2.86 1.02 6.85l4.01 3.14C6.01 6.94 8.76 4.75 12 4.75z"
          />
        </svg>
        Continue with Google
      </button>

      <div className="relative flex items-center py-0.5">
        <div className="flex-1 border-t border-coffee-200" />
        <span className="px-3 text-xs font-medium text-stone-400">
          or sign in with email
        </span>
        <div className="flex-1 border-t border-coffee-200" />
      </div>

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
