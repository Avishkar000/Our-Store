"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { completeAccountProfileAction } from "@/app/actions/account";
import { btnBuy, card, errorBox, input, label } from "@/lib/ui";

export function CompleteProfileForm({ defaultUsername }: { defaultUsername: string }) {
  const router = useRouter();
  const [username, setUsername] = useState(defaultUsername.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20));
  const [role, setRole] = useState<"seller" | "customer" | "">("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await completeAccountProfileAction(username, role);
    if (!result.ok) {
      setError(result.error || "Could not save your profile.");
      setBusy(false);
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className={`${card} space-y-4 p-5`}>
      <div>
        <label className={label} htmlFor="profile-username">Username</label>
        <input id="profile-username" required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" value={username} onChange={(event) => setUsername(event.target.value)} className={input} />
      </div>
      <div>
        <label className={label} htmlFor="profile-role">Account type</label>
        <select id="profile-role" required value={role} onChange={(event) => setRole(event.target.value as "seller" | "customer")} className={input}>
          <option value="" disabled>Select account type</option>\n          <option value="customer">Customer Account</option>
          <option value="seller">Seller Account</option>
        </select>
      </div>
      {error && <p className={errorBox}>{error}</p>}
      <button disabled={busy} className={`${btnBuy} w-full py-3`}>{busy ? "Saving…" : "Save account"}</button>
    </form>
  );
}
