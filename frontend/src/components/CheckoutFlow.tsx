"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useState } from "react";
import CartThumbnail from "@/components/CartThumbnail";
import Stepper from "@/components/Stepper";
import { formatPrice, getProductById } from "@/lib/products";
import { useCart } from "@/lib/useCart";

const steps = ["Your Info", "Review Order", "Payment"];

const inputClasses =
  "mt-1.5 w-full rounded-lg border border-paper bg-cream px-4 py-2.5 text-charcoal placeholder:text-brown/40 outline-none transition-colors focus:border-secondary";

type CustomerInfo = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
};

type PaymentMethod = "bank" | "cod";

function generateOrderNumber() {
  return `RP-${Math.floor(100000 + Math.random() * 900000)}`;
}

export default function CheckoutFlow() {
  const { ids, clear } = useCart();
  const items = useMemo(
    () =>
      ids
        .map((id) => getProductById(id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [ids],
  );
  const subtotal = items.reduce((sum, p) => sum + p.price, 0);

  const [step, setStep] = useState(0);
  const [info, setInfo] = useState<CustomerInfo>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
  });
  const [payment, setPayment] = useState<PaymentMethod | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [placedTotal, setPlacedTotal] = useState(0);

  const infoValid =
    info.name.trim() && info.email.trim() && info.phone.trim() && info.address.trim() && info.city.trim();

  if (items.length === 0 && !orderNumber) {
    return (
      <div className="rounded-3xl border border-paper bg-beige px-6 py-16 text-center">
        <p className="font-display text-lg uppercase tracking-tight text-forest">
          Your cart is empty
        </p>
        <p className="mt-2 text-sm text-brown">
          Add a pair to your cart before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-105 hover:shadow-lg"
        >
          Browse The Shop
        </Link>
      </div>
    );
  }

  if (orderNumber) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="rounded-3xl border border-paper bg-beige px-6 py-16 text-center"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary/15">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-secondary"
            />
          </svg>
        </div>
        <p className="mt-4 font-display text-2xl uppercase tracking-tight text-forest">
          Order Placed
        </p>
        <p className="mt-2 text-sm text-brown">
          Order <span className="font-semibold text-secondary">{orderNumber}</span>{" "}
          is confirmed. We&rsquo;ll reach out at {info.email} to finalize delivery.
        </p>
        <div className="mx-auto mt-6 max-w-sm rounded-2xl bg-beige p-5 text-left text-sm text-brown">
          <div className="flex justify-between font-display text-forest">
            <span>Total</span>
            <span>{formatPrice(placedTotal)}</span>
          </div>
          <p className="mt-2">
            {payment === "bank" ? "Paying via bank transfer" : "Paying cash on delivery"}
          </p>
          <p className="mt-1">
            Shipping to {info.address}, {info.city}
          </p>
        </div>
        <Link
          href="/shop"
          className="mt-8 inline-block rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-105 hover:shadow-lg"
        >
          Continue Shopping
        </Link>
      </motion.div>
    );
  }

  return (
    <div>
      <Stepper steps={steps} current={step} />

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-paper bg-beige p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {step === 0 ? (
              <motion.div
                key="info"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="font-display text-lg uppercase tracking-tight text-forest">
                  Your Information
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="text-xs uppercase tracking-wide text-brown sm:col-span-2">
                    Full Name
                    <input
                      value={info.name}
                      onChange={(e) => setInfo((i) => ({ ...i, name: e.target.value }))}
                      className={inputClasses}
                      required
                    />
                  </label>
                  <label className="text-xs uppercase tracking-wide text-brown">
                    Email
                    <input
                      type="email"
                      value={info.email}
                      onChange={(e) => setInfo((i) => ({ ...i, email: e.target.value }))}
                      className={inputClasses}
                      required
                    />
                  </label>
                  <label className="text-xs uppercase tracking-wide text-brown">
                    Phone
                    <input
                      type="tel"
                      value={info.phone}
                      onChange={(e) => setInfo((i) => ({ ...i, phone: e.target.value }))}
                      className={inputClasses}
                      required
                    />
                  </label>
                  <label className="text-xs uppercase tracking-wide text-brown sm:col-span-2">
                    Delivery Address
                    <input
                      value={info.address}
                      onChange={(e) => setInfo((i) => ({ ...i, address: e.target.value }))}
                      className={inputClasses}
                      required
                    />
                  </label>
                  <label className="text-xs uppercase tracking-wide text-brown">
                    City
                    <input
                      value={info.city}
                      onChange={(e) => setInfo((i) => ({ ...i, city: e.target.value }))}
                      className={inputClasses}
                      required
                    />
                  </label>
                </div>
              </motion.div>
            ) : null}

            {step === 1 ? (
              <motion.div
                key="review"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg uppercase tracking-tight text-forest">
                    Review Order
                  </h2>
                  <Link
                    href="/cart"
                    className="text-xs uppercase tracking-wide text-brown/60 hover:text-secondary"
                  >
                    Edit Cart
                  </Link>
                </div>
                <div className="mt-5 space-y-3">
                  {items.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-4 rounded-xl border border-paper p-3"
                    >
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                        <CartThumbnail product={product} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm uppercase tracking-tight text-forest">
                          {product.name}
                        </p>
                        <p className="text-xs text-brown/70">
                          Size {product.size} &middot; {product.condition}
                        </p>
                      </div>
                      <span className="shrink-0 font-display text-sm text-secondary">
                        {formatPrice(product.price)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 rounded-xl bg-beige p-4 text-sm text-brown">
                  <p className="font-display text-xs uppercase tracking-wide text-forest">
                    Deliver To
                  </p>
                  <p className="mt-1">{info.name}</p>
                  <p>{info.address}, {info.city}</p>
                  <p>{info.phone} &middot; {info.email}</p>
                </div>
              </motion.div>
            ) : null}

            {step === 2 ? (
              <motion.div
                key="payment"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="font-display text-lg uppercase tracking-tight text-forest">
                  Payment Method
                </h2>
                <div className="mt-5 space-y-3">
                  {(
                    [
                      {
                        id: "bank" as const,
                        title: "Bank Transfer",
                        body: "We'll send account details once you place your order.",
                      },
                      {
                        id: "cod" as const,
                        title: "Cash on Delivery",
                        body: "Pay in cash when your pair arrives.",
                      },
                    ]
                  ).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPayment(option.id)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                        payment === option.id
                          ? "border-secondary bg-secondary/10"
                          : "border-paper hover:border-secondary/40"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                          payment === option.id ? "border-secondary" : "border-paper"
                        }`}
                      >
                        {payment === option.id ? (
                          <span className="h-2 w-2 rounded-full bg-secondary" />
                        ) : null}
                      </span>
                      <span>
                        <span className="block font-display text-sm uppercase tracking-tight text-forest">
                          {option.title}
                        </span>
                        <span className="mt-0.5 block text-sm text-brown">{option.body}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between border-t border-paper pt-6">
            {step > 0 ? (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="font-display text-sm uppercase tracking-wide text-brown transition-colors hover:text-secondary"
              >
                &larr; Back
              </button>
            ) : (
              <span />
            )}

            {step < 2 ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                disabled={step === 0 && !infoValid}
                className="rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={() => {
                  const number = generateOrderNumber();
                  setPlacedTotal(subtotal);
                  clear();
                  setOrderNumber(number);
                }}
                disabled={!payment}
                className="rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
              >
                Place Order
              </button>
            )}
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-paper bg-beige p-6">
          <h2 className="font-display text-sm uppercase tracking-wide text-forest">
            Order Summary
          </h2>
          <div className="mt-4 space-y-2 text-sm text-brown">
            <div className="flex justify-between">
              <span>
                {items.length} {items.length === 1 ? "pair" : "pairs"}
              </span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-brown/60">
              <span>Delivery</span>
              <span>Confirmed by seller</span>
            </div>
          </div>
          <div className="mt-4 flex justify-between border-t border-paper pt-4 font-display text-base text-forest">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
