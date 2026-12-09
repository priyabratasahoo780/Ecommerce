"use client";

import { useState } from "react";
import Link from "next/link";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Order Help");
  const [orderNumber, setOrderNumber] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 600);
  };

  function handleReset() {
    setName("");
    setEmail("");
    setTopic("Order Help");
    setOrderNumber("");
    setMessage("");
    setSubmitted(false);
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-[#131921] text-white p-6 sm:p-8 shadow-md">
        <img
          src="/images/contact-hero-bg.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-75"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#131921]/92 via-[#131921]/65 to-[#232F3E]/35"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-wider text-[#E69F00]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E69F00]" />
              Customer Care
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Contact Support
            </h1>
            <p className="text-slate-200 text-sm leading-relaxed">
              Have questions about an order, delivery status, or 7-day return request? Reach our team anytime.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 rounded-2xl bg-[#131921]/80 backdrop-blur-xs border border-white/15 px-4 py-3 text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
            <div>
              <p className="font-bold text-white">Typical Reply Time</p>
              <p className="text-slate-300 text-[11px]">Under 24 hours · 7 days a week</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#D5D9D9] bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-[#0F1111]">
              Quick Help Channels
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3.5 rounded-xl border border-[#D5D9D9]/70 bg-[#F8F9FA] p-4 hover:border-[#E69F00] transition">
                <span className="w-10 h-10 rounded-xl bg-[#131921] text-[#E69F00] flex items-center justify-center shrink-0">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                    />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0F1111]">Email Support</p>
                  <a
                    href="mailto:support@velora.store"
                    className="text-xs font-semibold text-[#007185] hover:text-[#C7511F] hover:underline"
                  >
                    support@velora.store
                  </a>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Typical reply within 24 hours
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-[#D5D9D9]/70 bg-[#F8F9FA] p-4 hover:border-[#E69F00] transition">
                <span className="w-10 h-10 rounded-xl bg-[#E69F00]/15 text-[#B45309] flex items-center justify-center shrink-0">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
                    />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-bold text-[#0F1111]">
                    Order &amp; Returns
                  </p>
                  <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                    Cancel pending orders or request 7-day returns directly in your account.
                  </p>
                  <Link
                    href="/orders"
                    className="inline-block text-xs font-bold text-[#007185] hover:text-[#C7511F] hover:underline mt-1.5"
                  >
                    Go to My Orders →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D5D9D9] bg-white p-5 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#F3F4F6] text-[#131921] flex items-center justify-center shrink-0">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                  />
                </svg>
              </span>
              <div>
                <p className="text-xs font-bold text-[#0F1111]">Store Policies</p>
                <p className="text-[11px] text-stone-500">
                  Cash on Delivery &amp; 7-day return window
                </p>
              </div>
            </div>
            <Link
              href="/terms"
              className="px-3.5 py-2 rounded-xl border border-[#D5D9D9] bg-[#F3F4F6] hover:bg-[#131921] hover:border-[#131921] hover:text-white text-xs font-semibold text-[#0F1111] shrink-0 transition"
            >
              Read Terms
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 border border-[#D5D9D9] rounded-2xl bg-white shadow-xs">
          <div className="border-b border-[#EAEDED] pb-4 mb-5">
            <h2 className="text-lg font-bold text-[#0F1111]">
              Send us a message
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Include your order number if you are writing about an existing delivery.
            </p>
          </div>

          {submitted ? (
            <div
              role="status"
              className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6 text-center space-y-3"
            >
              <div className="w-11 h-11 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center text-lg font-bold">
                ✓
              </div>
              <h3 className="text-base font-bold text-emerald-950">
                Message Received!
              </h3>
              <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
                Thanks {name || "for reaching out"}. Our support team will follow up regarding{" "}
                <span className="font-semibold">{topic}</span> within 24 hours.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 rounded-xl border border-[#D5D9D9] bg-white hover:bg-[#F3F4F6] text-xs font-semibold text-[#0F1111] transition cursor-pointer"
                >
                  Send Another Message
                </button>
                <Link
                  href="/products"
                  className="px-4 py-2 rounded-xl bg-[#E69F00] hover:bg-[#F59E0B] text-xs font-bold text-[#131921] transition"
                >
                  Continue Shopping →
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-[#0F1111] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full px-3.5 py-2.5 border border-[#D5D9D9] bg-[#F8F9FA] rounded-xl text-sm text-[#0F1111] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E69F00]/30 focus:border-[#E69F00] transition"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-[#0F1111] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 border border-[#D5D9D9] bg-[#F8F9FA] rounded-xl text-sm text-[#0F1111] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E69F00]/30 focus:border-[#E69F00] transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-semibold text-[#0F1111] mb-1.5"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D5D9D9] bg-[#F8F9FA] rounded-xl text-sm text-[#0F1111] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E69F00]/30 focus:border-[#E69F00] transition"
                  >
                    <option value="Order & Delivery">Order &amp; Delivery</option>
                    <option value="Return & Refund">Return &amp; Refund</option>
                    <option value="Product Question">Product Question</option>
                    <option value="Account Support">Account Support</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-order"
                    className="block text-xs font-semibold text-[#0F1111] mb-1.5"
                  >
                    Order Number <span className="text-stone-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    id="contact-order"
                    type="text"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="e.g. ORD-1024"
                    className="w-full px-3.5 py-2.5 border border-[#D5D9D9] bg-[#F8F9FA] rounded-xl text-sm text-[#0F1111] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E69F00]/30 focus:border-[#E69F00] transition"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#0F1111] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can help..."
                  className="w-full px-3.5 py-2.5 border border-[#D5D9D9] bg-[#F8F9FA] rounded-xl text-sm text-[#0F1111] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E69F00]/30 focus:border-[#E69F00] transition"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-stone-400">
                  We never share your contact details.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-[#E69F00] hover:bg-[#F59E0B] text-[#131921] text-sm font-bold rounded-xl shadow-xs transition disabled:opacity-50 cursor-pointer shrink-0"
                >
                  {isSubmitting ? "Sending..." : "Send Message →"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
