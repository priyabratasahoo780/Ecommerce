"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { placeOrderAction } from "@/actions/order.actions";
import { syncCartAction } from "@/actions/cart.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import {
  checkoutSchema,
  type CheckoutFormValues,
} from "@/lib/validations/checkout.schema";
import {
  calculateCartTotals,
  type CartClientItem,
} from "@/lib/cart-utils";

export default function CheckoutForm({
  defaultName,
  serverItems,
}: {
  defaultName: string;
  serverItems: CartClientItem[];
}) {
  const storeItems = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  const displayItems =
    serverItems.length > 0
      ? serverItems
      : hasHydrated
      ? storeItems
      : serverItems;

  const { subtotal, shippingFee, total } = calculateCartTotals(displayItems);

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
      paymentMethod: "COD",
      upiId: "",
      cardName: "",
      cardLast4: "",
    },
  });

  const selectedPayment = useWatch({ control, name: "paymentMethod" }) ?? "COD";

  const PAYMENT_OPTIONS = [
    {
      value: "COD" as const,
      badge: "CASH",
      title: "Cash on delivery",
      description: "Pay in cash when your order arrives.",
    },
    {
      value: "UPI" as const,
      badge: "UPI",
      title: "UPI",
      description: "Enter your UPI ID or linked mobile number.",
    },
    {
      value: "CARD" as const,
      badge: "CARD",
      title: "Credit or debit card",
      description: "Enter a card name and a four-digit reference.",
    },
  ];

  async function onSubmit(values: CheckoutFormValues) {
    setServerError(null);

    if (serverItems.length === 0 && storeItems.length > 0) {
      const syncRes = await syncCartAction(
        storeItems.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        })),
        "merge"
      );
      if (!syncRes.success) {
        setServerError(syncRes.message || "Unable to sync cart for checkout.");
        return;
      }
    }

    const res = await placeOrderAction(values);
    if (res && !res.success) {
      setServerError(res.message);
    }
  }

  if (displayItems.length === 0) {
    return (
      <div className="p-10 rounded-2xl border border-dashed border-coffee-300 bg-white text-center space-y-3">
        <h2 className="text-lg font-bold text-coffee-950">
          Your cart is empty
        </h2>
        <p className="text-sm text-stone-500">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="inline-block px-5 py-2.5 rounded-xl bg-coffee-700 text-white text-sm font-semibold hover:bg-coffee-800"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="lg:col-span-7 rounded-2xl border border-coffee-200 bg-white p-6 space-y-4 shadow-xs"
      >
        <div className="border-b border-coffee-100 pb-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-coffee-700">
            Step 1 · Shipping
          </p>
          <h2 className="text-lg font-bold text-coffee-950 mt-0.5">
            Delivery Address
          </h2>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
          >
            {serverError}
          </div>
        )}

        <div>
          <label
            htmlFor="checkout-fullName"
            className="block text-xs font-semibold text-coffee-800 mb-1"
          >
            Full Name
          </label>
          <input
            id="checkout-fullName"
            type="text"
            {...register("fullName")}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "err-fullName" : undefined}
            className="w-full rounded-xl border border-coffee-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700"
          />
          {errors.fullName && (
            <p id="err-fullName" role="alert" className="text-xs text-rose-600 mt-1">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="checkout-phone"
            className="block text-xs font-semibold text-coffee-800 mb-1"
          >
            Phone Number
          </label>
          <input
            id="checkout-phone"
            type="tel"
            {...register("phone")}
            placeholder="+91 98765 43210"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "err-phone" : undefined}
            className="w-full rounded-xl border border-coffee-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700"
          />
          {errors.phone && (
            <p id="err-phone" role="alert" className="text-xs text-rose-600 mt-1">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="checkout-addressLine"
            className="block text-xs font-semibold text-coffee-800 mb-1"
          >
            Address Line
          </label>
          <input
            id="checkout-addressLine"
            type="text"
            {...register("addressLine")}
            placeholder="House / Flat, Street, Landmark"
            aria-invalid={Boolean(errors.addressLine)}
            aria-describedby={errors.addressLine ? "err-addressLine" : undefined}
            className="w-full rounded-xl border border-coffee-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700"
          />
          {errors.addressLine && (
            <p id="err-addressLine" role="alert" className="text-xs text-rose-600 mt-1">
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="checkout-city"
              className="block text-xs font-semibold text-coffee-800 mb-1"
            >
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              {...register("city")}
              aria-invalid={Boolean(errors.city)}
              aria-describedby={errors.city ? "err-city" : undefined}
              className="w-full rounded-xl border border-coffee-300 px-3 py-2 text-sm"
            />
            {errors.city && (
              <p id="err-city" role="alert" className="text-xs text-rose-600 mt-1">
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="block text-xs font-semibold text-coffee-800 mb-1"
            >
              State
            </label>
            <input
              id="checkout-state"
              type="text"
              {...register("state")}
              aria-invalid={Boolean(errors.state)}
              aria-describedby={errors.state ? "err-state" : undefined}
              className="w-full rounded-xl border border-coffee-300 px-3 py-2 text-sm"
            />
            {errors.state && (
              <p id="err-state" role="alert" className="text-xs text-rose-600 mt-1">
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-pincode"
              className="block text-xs font-semibold text-coffee-800 mb-1"
            >
              Pincode
            </label>
            <input
              id="checkout-pincode"
              type="text"
              {...register("pincode")}
              aria-invalid={Boolean(errors.pincode)}
              aria-describedby={errors.pincode ? "err-pincode" : undefined}
              className="w-full rounded-xl border border-coffee-300 px-3 py-2 text-sm"
            />
            {errors.pincode && (
              <p id="err-pincode" role="alert" className="text-xs text-rose-600 mt-1">
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-coffee-100 space-y-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-coffee-700">
              Step 2 · Payment
            </p>
            <h2 className="text-lg font-bold text-coffee-950 mt-0.5">
              Payment method
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Choose how you would like to pay
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Payment method"
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            {PAYMENT_OPTIONS.map((opt) => {
              const active = selectedPayment === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`relative flex flex-col justify-between rounded-2xl border p-4 cursor-pointer transition-all ${
                    active
                      ? "border-coffee-700 bg-coffee-50/70 ring-1 ring-coffee-700 shadow-xs"
                      : "border-coffee-200 bg-white hover:border-coffee-300"
                  }`}
                >
                  <input
                    type="radio"
                    value={opt.value}
                    {...register("paymentMethod")}
                    className="sr-only"
                  />
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold tracking-wider uppercase ${
                        active
                          ? "bg-coffee-700 text-white"
                          : "bg-coffee-100 text-coffee-700"
                      }`}
                    >
                      {opt.badge}
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        active
                          ? "border-coffee-700"
                          : "border-stone-400"
                      }`}
                    >
                      {active && (
                        <span className="w-2 h-2 rounded-full bg-coffee-700" />
                      )}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm font-bold text-coffee-950">
                      {opt.title}
                    </p>
                    <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                      {opt.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>

          {selectedPayment === "UPI" && (
            <div className="rounded-xl border border-coffee-200 bg-coffee-50/60 p-4 space-y-1.5">
              <label
                htmlFor="checkout-upiId"
                className="block text-xs font-semibold text-coffee-800"
              >
                UPI ID or Linked Mobile Number
              </label>
              <input
                id="checkout-upiId"
                type="text"
                placeholder="e.g. name@okaxis or 9876543210"
                {...register("upiId")}
                aria-invalid={Boolean(errors.upiId)}
                aria-describedby={errors.upiId ? "err-upiId" : undefined}
                className="w-full rounded-xl border border-coffee-300 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700"
              />
              {errors.upiId && (
                <p id="err-upiId" role="alert" className="text-xs text-rose-600 mt-1">
                  {errors.upiId.message}
                </p>
              )}
            </div>
          )}

          {selectedPayment === "CARD" && (
            <div className="rounded-xl border border-coffee-200 bg-coffee-50/60 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-cardName"
                  className="block text-xs font-semibold text-coffee-800 mb-1"
                >
                  Name on Card
                </label>
                <input
                  id="checkout-cardName"
                  type="text"
                  placeholder="Alex Rivera"
                  {...register("cardName")}
                  aria-invalid={Boolean(errors.cardName)}
                  aria-describedby={errors.cardName ? "err-cardName" : undefined}
                  className="w-full rounded-xl border border-coffee-300 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700"
                />
                {errors.cardName && (
                  <p id="err-cardName" role="alert" className="text-xs text-rose-600 mt-1">
                    {errors.cardName.message}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="checkout-cardLast4"
                  className="block text-xs font-semibold text-coffee-800 mb-1"
                >
                  Last 4 Digits
                </label>
                <input
                  id="checkout-cardLast4"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="4242"
                  {...register("cardLast4")}
                  aria-invalid={Boolean(errors.cardLast4)}
                  aria-describedby={errors.cardLast4 ? "err-cardLast4" : undefined}
                  className="w-full rounded-xl border border-coffee-300 bg-white px-3.5 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-coffee-700/20 focus:border-coffee-700"
                />
                {errors.cardLast4 && (
                  <p id="err-cardLast4" role="alert" className="text-xs text-rose-600 mt-1">
                    {errors.cardLast4.message}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 px-4 rounded-xl bg-coffee-700 hover:bg-coffee-800 text-white text-sm font-bold shadow-xs transition disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting
            ? "Placing Order..."
            : `Place Order (${
                selectedPayment === "UPI"
                  ? "UPI"
                  : selectedPayment === "CARD"
                  ? "Card"
                  : "Cash on Delivery"
              } • $${total.toFixed(2)})`}
        </button>
      </form>

      <div className="lg:col-span-5 rounded-2xl border border-coffee-200 bg-white p-6 space-y-4 shadow-xs">
        <h2 className="text-lg font-bold text-coffee-950">Order Summary</h2>
        <div className="divide-y divide-coffee-100 max-h-72 overflow-y-auto">
          {displayItems.map((item) => (
            <div
              key={`${item.productId}-${item.variant}`}
              className="py-2.5 flex items-center justify-between gap-3 text-sm"
            >
              <div className="min-w-0">
                <p className="font-semibold text-coffee-950 truncate">
                  {item.name}
                </p>
                <p className="text-xs text-stone-500">
                  {item.variant} • Qty {item.quantity}
                </p>
              </div>
              <span className="font-bold text-coffee-950 shrink-0">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-coffee-100 space-y-2 text-sm">
          <div className="flex justify-between text-stone-600">
            <span>Subtotal</span>
            <span className="font-semibold text-coffee-950">
              ${subtotal.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-stone-600">
            <span>Shipping</span>
            <span className="font-semibold text-coffee-950">
              {shippingFee === 0 ? (
                <span className="text-emerald-600">Free</span>
              ) : (
                `$${shippingFee.toFixed(2)}`
              )}
            </span>
          </div>
          <div className="pt-2 border-t border-coffee-100 flex justify-between text-base font-extrabold text-coffee-950">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
