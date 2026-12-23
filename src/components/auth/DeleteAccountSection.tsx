"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteAccountAction } from "@/app/actions/account";

export function DeleteAccountSection({ accountType }: { accountType: "seller" | "customer" }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const result = await deleteAccountAction(password, confirmation);
      if (!result.ok) {
        setError(result.error || "Account deletion failed. Please try again.");
        return;
      }
      router.replace("/account-deleted");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Account deletion failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-[0_3px_14px_rgba(24,56,45,0.035)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-red-700">Delete account</h2>
          <p className="mt-1 max-w-xl text-sm text-slate-600">
            Permanently remove your Marketly account. This action cannot be undone.
          </p>
        </div>
        {!expanded && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="rounded-xl border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
          >
            Delete account
          </button>
        )}
      </div>

      {expanded && (
        <form onSubmit={submit} className="mt-4 space-y-4 border-t border-red-100 pt-4">
          <div className="rounded-xl bg-red-50 p-3.5 text-sm text-red-800">
            <p className="font-bold">Please read before continuing</p>
            {accountType === "seller" ? (
              <p className="mt-1">
                Your seller profile and all items you listed will be removed. Your cart and any customer orders attached to this account will also be deleted. Other sellers' listings are not affected.
              </p>
            ) : (
              <p className="mt-1">
                Your customer profile, cart, and order history attached to this account will be permanently deleted.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="delete-account-password" className="mb-1 block text-sm font-semibold text-[#355646]">
              Current password
            </label>
            <input
              id="delete-account-password"
              type="password"
              autoComplete="current-password"
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-[#cedbd1] bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#4f896a] focus:ring-2 focus:ring-[#4f896a]/20"
            />
          </div>

          <div>
            <label htmlFor="delete-account-confirmation" className="mb-1 block text-sm font-semibold text-[#355646]">
              Type DELETE to confirm
            </label>
            <input
              id="delete-account-confirmation"
              type="text"
              autoComplete="off"
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              placeholder="DELETE"
              className="w-full rounded-xl border border-[#cedbd1] bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#4f896a] focus:ring-2 focus:ring-[#4f896a]/20"
            />
          </div>

          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy || confirmation.trim().toUpperCase() !== "DELETE" || password.length < 8}
              className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Deleting account…" : "Permanently delete account"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setExpanded(false);
                setPassword("");
                setConfirmation("");
                setError("");
              }}
              className="rounded-xl border border-[#cedbd1] px-4 py-2.5 text-sm font-semibold text-[#355646] transition hover:bg-[#f1f7ef] disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
