"use client";

import { useActionState, useRef, useState, useTransition, type FormEvent, type ChangeEvent } from "react";
import { listProductAction } from "@/app/actions/seller";
import type { FormState } from "@/lib/action-state";
import { CATEGORIES } from "@/lib/constants";
import { resizeImage } from "@/lib/images";
import { btnBuy, card, errorBox, input, label, sectionTitle, successBox } from "@/lib/ui";

export function ListingForm() {
  const [state, formAction, actionPending] = useActionState<FormState, FormData>(listProductAction, {});
  const [thumbnail, setThumbnail] = useState("");
  const [preview, setPreview] = useState("");
  const [processing, setProcessing] = useState(false);
  const [localError, setLocalError] = useState("");
  const [submitting, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLocalError("Please select an image file.");
      return;
    }
    setLocalError("");
    setProcessing(true);
    try {
      const resized = await resizeImage(file, 800, 0.76);
      setThumbnail(resized);
      setPreview(resized);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Could not read this photo.");
    } finally {
      setProcessing(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processing || submitting) return;
    const data = new FormData(event.currentTarget);
    data.set("thumbnail", thumbnail);
    startTransition(() => formAction(data));
  }

  return (
    <form ref={formRef} onSubmit={submit} className="space-y-5">
      <section className={`${card} space-y-4 p-5`}>
        <h2 className={sectionTitle}>Shopkeeper details</h2>
        <div>
          <label htmlFor="sellerName" className={label}>Shop name or your name</label>
          <input id="sellerName" name="sellerName" required minLength={2} maxLength={100} placeholder="e.g. Shree General Stores" className={input} />
        </div>
        <div>
          <label htmlFor="sellerEmail" className={label}>Email address for order notifications</label>
          <input id="sellerEmail" name="sellerEmail" type="email" autoComplete="email" required maxLength={254} placeholder="shop@example.com" className={input} />
          <p className="mt-1 text-xs text-slate-500">When a customer orders this item, the order details will be emailed to this address.</p>
        </div>
      </section>

      <section className={`${card} space-y-4 p-5`}>
        <h2 className={sectionTitle}>Item details</h2>
        <div>
          <label htmlFor="title" className={label}>Item name</label>
          <input id="title" name="title" required minLength={2} maxLength={150} placeholder="Enter the exact item name" className={input} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="category" className={label}>Category</label>
            <select id="category" name="category" required defaultValue="" className={input}>
              <option value="" disabled>Select category</option>
              {CATEGORIES.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="price" className={label}>Price (₹)</label>
            <input id="price" name="price" type="number" min="1" max="10000000" step="1" required placeholder="100" className={input} />
          </div>
          <div>
            <label htmlFor="stock" className={label}>Available quantity</label>
            <input id="stock" name="stock" type="number" min="0" max="100000" step="1" required defaultValue="1" className={input} />
          </div>
        </div>
        <div>
          <label htmlFor="description" className={label}>Description (optional)</label>
          <textarea id="description" name="description" rows={4} maxLength={3000} placeholder="Add size, brand, weight or other useful details." className={input} />
        </div>
      </section>

      <section className={`${card} space-y-3 p-5`}>
        <div>
          <h2 className={sectionTitle}>Item photo (optional)</h2>
          <p className="mt-1 text-xs text-slate-500">A photo helps customers identify the item. No stock photos or sample items are added automatically.</p>
        </div>
        <input type="file" accept="image/*" onChange={handlePhoto} className="block w-full text-sm text-slate-700" />
        {processing && <p className="text-sm text-slate-500">Preparing photo…</p>}
        {preview && (
          <div className="h-36 w-36 overflow-hidden rounded border border-slate-200 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Item preview" className="h-full w-full object-contain" />
          </div>
        )}
      </section>

      {localError && <p className={errorBox}>{localError}</p>}
      {state.error && <p className={errorBox}>{state.error}</p>}
      {state.message && (
        <div className={successBox}>
          <p>{state.message}</p>
          {state.productId && <a href={`/products/${state.productId}`} className="mt-1 inline-block font-semibold underline">View listed item</a>}
          <p className="mt-1 text-xs">This listing is saved in the website database and remains available after you close the browser.</p>
        </div>
      )}

      <button type="submit" disabled={processing || actionPending || submitting} className={`${btnBuy} w-full py-3`}>
        {processing ? "Preparing photo…" : actionPending || submitting ? "Publishing…" : "Publish item"}
      </button>
    </form>
  );
}
