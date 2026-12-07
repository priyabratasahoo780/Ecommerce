"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import AuthShell from "@/components/auth/auth-shell";
import PasswordInput from "@/components/auth/password-input";
import { registerAccountAction } from "@/actions/auth.actions";
import { registerSchema } from "@/lib/validations/auth.schema";
import { getSafeCallbackUrl } from "@/lib/format";

export default function RegisterForm({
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

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const checks = useMemo(
    () => ({
      minLength: password.length >= 8,
      hasLetter: /[a-zA-Z]/.test(password),
      hasNumber: /\d/.test(password),
    }),
    [password]
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = registerSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setLoading(true);
    const result = await registerAccountAction(parsed.data);

    if (!result.success) {
      setLoading(false);
      setError(result.message || "Unable to create account.");
      if (result.fieldErrors) setFieldErrors(result.fieldErrors);
      return;
    }

    const signInRes = await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });

    if (signInRes?.error) {
      setLoading(false);
      router.push("/login");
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
      mode="register"
      title="Create your account"
      subtitle="Join NovaMart to check out, track orders, and write verified reviews"
      redirect={callbackParam}
    >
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
          or register with email
        </span>
        <div className="flex-1 border-t border-coffee-200" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="name" className="block text-sm font-medium text-coffee-800">
            Full name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            disabled={loading}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Doe"
            aria-invalid={Boolean(fieldErrors.name?.[0])}
            aria-describedby={fieldErrors.name?.[0] ? "reg-name-err" : undefined}
            className="w-full rounded-xl border border-coffee-300 bg-white px-3.5 py-2.5 text-sm text-coffee-950 focus:outline-none focus:ring-2 focus:border-coffee-700 focus:ring-coffee-700/20"
          />
          {fieldErrors.name?.[0] && (
            <p id="reg-name-err" className="text-xs text-red-600 font-medium">
              {fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-medium text-coffee-800">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            disabled={loading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.email?.[0])}
            aria-describedby={fieldErrors.email?.[0] ? "reg-email-err" : undefined}
            className="w-full rounded-xl border border-coffee-300 bg-white px-3.5 py-2.5 text-sm text-coffee-950 focus:outline-none focus:ring-2 focus:border-coffee-700 focus:ring-coffee-700/20"
          />
          {fieldErrors.email?.[0] && (
            <p id="reg-email-err" className="text-xs text-red-600 font-medium">
              {fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <PasswordInput
            id="password"
            name="password"
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="Create a strong password"
            autoComplete="new-password"
            error={fieldErrors.password?.[0]}
            disabled={loading}
          />
          <ul className="grid grid-cols-1 gap-1 text-xs text-stone-500">
            <li className={checks.minLength ? "text-emerald-700 font-medium" : ""}>
              {checks.minLength ? "✓" : "•"} At least 8 characters
            </li>
            <li className={checks.hasLetter ? "text-emerald-700 font-medium" : ""}>
              {checks.hasLetter ? "✓" : "•"} At least one letter
            </li>
            <li className={checks.hasNumber ? "text-emerald-700 font-medium" : ""}>
              {checks.hasNumber ? "✓" : "•"} At least one number
            </li>
          </ul>
        </div>

        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={fieldErrors.confirmPassword?.[0]}
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-sm font-semibold shadow-xs transition disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <div className="pt-2 border-t border-coffee-100 text-center text-sm text-stone-500">
        Already have an account?{" "}
        <Link
          href={
            callbackParam
              ? `/login?callbackUrl=${encodeURIComponent(callbackParam)}`
              : "/login"
          }
          className="font-semibold text-coffee-700 hover:underline"
        >
          Sign in
        </Link>
      </div>
    </AuthShell>
  );
}
