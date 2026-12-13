"use client";

import { useActionState } from "react";
import { placeOrderAction } from "@/app/actions/order";
import type { FormState } from "@/lib/action-state";
import { formatPrice } from "@/lib/constants";
import { btnBuy, card, errorBox, input, label, successBox } from "@/lib/ui";

export function OrderForm({ productId, stock, price }: { productId: string; stock: number; price: number }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(placeOrderAction, {});

  if (state.orderId) {
    return (
      <div className={`${card} space-y-3 p-5`}>
        <div className={successBox}>
          <p className="font-semibold">{state.message}</p>
          <p className="mt-1 text-xs">Order number: {state.orderId}</p>
        </div>
        {state.notificationWarning && (
          <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{state.notificationWarning}</p>
        )}
        <p className="text-sm text-slate-600">Keep this order number. Total to pay on delivery: <strong>{formatPrice(state.total ?? price)}</strong>.</p>
      </div>
    );
  }

  if (stock < 1) return <p className="font-semibold text-red-600">Currently out of stock.</p>;

  return (
    <form action={formAction} className={`${card} space-y-4 p-5`}>
      <input type="hidden" name="productId" value={productId} />
      <h2 className="text-lg font-semibold text-slate-900">Order this item</h2>
      <div>
        <label htmlFor="quantity" className={label}>Quantity</label>
        <input id="quantity" name="quantity" type="number" min="1" max={Math.min(stock, 20)} defaultValue="1" required className={input} />
        <p className="mt-1 text-xs text-slate-500">Available: {stock}</p>
      </div>
      <div>
        <label htmlFor="customerName" className={label}>Your name</label>
        <input id="customerName" name="customerName" autoComplete="name" minLength={2} maxLength={100} required placeholder="Full name" className={input} />
      </div>
      <div>
        <label htmlFor="deliveryAddress" className={label}>Delivery address</label>
        <textarea id="deliveryAddress" name="deliveryAddress" autoComplete="street-address" rows={3} minLength={8} maxLength={500} required placeholder="Flat / house number, street, area, city and PIN code" className={input} />
      </div>
      <div>
        <label htmlFor="landmark" className={label}>Landmark</label>
        <input id="landmark" name="landmark" maxLength={200} minLength={2} required placeholder="Nearby shop, school, building, etc." className={input} />
      </div>
      <div className="rounded-md border border-green-200 bg-green-50 p-3">
        <p className="font-semibold text-green-800">Payment method: Cash on Delivery</p>
        <p className="mt-1 text-sm text-green-700">Pay in cash only when the item is delivered. No card, UPI or online payment option is available.</p>
      </div>
      {state.error && <p className={errorBox}>{state.error}</p>}
      <button type="submit" disabled={pending} className={`${btnBuy} w-full py-3`}>
        {pending ? "Placing order…" : "Confirm order · Cash on Delivery"}
      </button>
    </form>
  );
}
