// Shared Tailwind class strings so every page looks consistent.

const base =
  "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60";

export const btnBuy = `${base} border border-[#fcd200] bg-buy text-slate-900 hover:brightness-95`;
export const btnOrange = `${base} bg-accent text-slate-900 hover:brightness-95`;
export const btnDark = `${base} bg-subnav text-white hover:bg-[#37475a]`;
export const btnOutline = `${base} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50`;
export const btnDanger = `${base} border border-red-300 bg-white text-red-600 hover:bg-red-50`;

export const card = "rounded-md border border-slate-200 bg-white";
export const sectionTitle = "text-lg font-semibold text-slate-900";
export const input =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";
export const label = "mb-1 block text-sm font-medium text-slate-700";
export const errorBox =
  "rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700";
export const successBox =
  "rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700";
