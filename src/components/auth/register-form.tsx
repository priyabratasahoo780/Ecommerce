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

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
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
            className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-blue-600 focus:ring-blue-600/20"
          />
          {fieldErrors.name?.[0] && (
            <p id="reg-name-err" className="text-xs text-red-600 font-medium">
              {fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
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
            className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-blue-600 focus:ring-blue-600/20"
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
          <ul className="grid grid-cols-1 gap-1 text-xs text-gray-500">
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
          className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs transition disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      {googleEnabled && (
        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl: redirectTarget })}
          className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 transition cursor-pointer"
        >
          Continue with Google
        </button>
      )}

      <div className="pt-2 border-t border-gray-100 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link
          href={
            callbackParam
              ? `/login?callbackUrl=${encodeURIComponent(callbackParam)}`
              : "/login"
          }
          className="font-semibold text-blue-600 hover:underline"
        >
          Sign in
        </Link>
      </div>
    </AuthShell>
  );
}
