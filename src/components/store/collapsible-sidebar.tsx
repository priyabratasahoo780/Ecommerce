"use client";

import React, { useState } from "react";

export default function CollapsibleSidebar({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="lg:hidden w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-coffee-200 bg-white text-sm font-semibold text-coffee-900 shadow-2xs cursor-pointer"
      >
        <span>{title}</span>
        <span className="text-xs font-bold text-coffee-700">
          {open ? "Hide Filters ▲" : "Show Filters ▼"}
        </span>
      </button>

      <div className={`${open ? "block" : "hidden"} lg:block`}>{children}</div>
    </div>
  );
}
