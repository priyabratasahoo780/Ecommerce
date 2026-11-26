"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ContactPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage("Sending your message...");

    setTimeout(() => {
      setStatusMessage("Message received! Redirecting to storefront...");
      setTimeout(() => {
        router.push("/");
      }, 800);
    }, 800);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200/80 pb-5">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-bold uppercase tracking-wider mb-2">
          Customer Care
        </span>
        <h1 className="text-3xl font-bold text-slate-900">Contact Support</h1>
        <p className="text-slate-500 text-sm mt-1">
          Have questions about an order, delivery status, or return request? We are here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Quick Help Channels
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                <span className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                  ✉
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900">Email Support</p>
                  <p className="text-xs text-slate-500">support@novamart.com</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Typical reply within 24 hours
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                <span className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                  📦
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900">Order &amp; Returns</p>
                  <p className="text-xs text-slate-500">
                    Cancel pending orders or request 7-day returns directly in your account.
                  </p>
                  <Link
                    href="/orders"
                    className="inline-block text-xs font-semibold text-blue-600 hover:underline mt-1"
                  >
                    Go to My Orders →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-slate-900">Store Policies</p>
              <p className="text-[11px] text-slate-500">
                Cash on Delivery &amp; 7-day return window
              </p>
            </div>
            <Link
              href="/terms"
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 shrink-0 transition"
            >
              Read Terms
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 border border-slate-200/80 rounded-2xl bg-white shadow-xs">
          <h2 className="text-lg font-bold text-slate-900 mb-1">
            Send us a message
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Include your order number if you are writing about an existing delivery.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="Jane Doe"
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Topic
                </label>
                <select
                  id="contact-topic"
                  defaultValue="Order Help"
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition"
                >
                  <option value="Order Help">Order &amp; Delivery</option>
                  <option value="Return Request">Return &amp; Refund</option>
                  <option value="Product Question">Product Question</option>
                  <option value="Account Support">Account Support</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={5}
                placeholder="Tell us how we can help..."
                className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition"
              />
            </div>

            {statusMessage && (
              <div
                role="status"
                className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold rounded-xl"
              >
                {statusMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-xs transition disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "Sending..." : "Send Message →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
