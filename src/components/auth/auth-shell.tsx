"use client";

import React from "react";
import Link from "next/link";

interface AuthShellProps {
  mode: "login" | "register";
  title: string;
  subtitle: string;
  redirect?: string | null;
  children: React.ReactNode;
}

export default function AuthShell({
  mode,
  title,
  subtitle,
  redirect,
  children,
}: AuthShellProps) {
  const query = redirect ? `?callbackUrl=${encodeURIComponent(redirect)}` : "";

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-md space-y-6">
        
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-coffee-700 to-coffee-700 text-white shadow-md shadow-coffee-700/20 mx-auto">
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-coffee-950">
            {title}
          </h1>
          <p className="text-sm text-stone-500">{subtitle}</p>
        </div>

        <div className="bg-white border border-coffee-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          
          <div
            className="grid grid-cols-2 p-1 bg-coffee-100 rounded-xl"
            role="tablist"
            aria-label="Authentication mode"
          >
            <Link
              href={`/login${query}`}
              role="tab"
              aria-selected={mode === "login"}
              className={`py-2 text-center text-sm font-semibold rounded-lg transition-all ${
                mode === "login"
                  ? "bg-white text-coffee-950 shadow-xs"
                  : "text-stone-500 hover:text-coffee-950"
              }`}
            >
              Sign In
            </Link>
            <Link
              href={`/register${query}`}
              role="tab"
              aria-selected={mode === "register"}
              className={`py-2 text-center text-sm font-semibold rounded-lg transition-all ${
                mode === "register"
                  ? "bg-white text-coffee-950 shadow-xs"
                  : "text-stone-500 hover:text-coffee-950"
              }`}
            >
              Create Account
            </Link>
          </div>

          {children}
        </div>

        <div className="flex items-center justify-between text-xs text-stone-400 px-1">
          <Link href="/" className="text-stone-500 hover:text-coffee-900 font-medium">
            ← Back to NovaMart
          </Link>
          <Link href="/terms" className="text-stone-500 hover:text-coffee-900 underline">
            Terms & Privacy
          </Link>
        </div>
      </div>
    </div>
  );
}
