// Shared Tailwind class strings so every page looks consistent.

const base =
  "inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-150 disabled:cursor-not-allowed disabled:opacity-60";

export const btnBuy = `${base} border border-[#b8d68b] bg-buy text-[#18382d] shadow-sm hover:-translate-y-0.5 hover:brightness-[0.98]`;
export const btnOrange = `${base} bg-accent text-[#18382d] shadow-sm hover:-translate-y-0.5 hover:brightness-95`;
export const btnDark = `${base} bg-subnav text-white hover:bg-[#173f31]`;
export const btnOutline = `${base} border border-[#cbd9cf] bg-white text-[#244b3c] hover:border-[#83ae91] hover:bg-[#f1f7ef]`;
export const btnDanger = `${base} border border-red-200 bg-white text-red-600 hover:bg-red-50`;

export const card = "rounded-2xl border border-[#e0e9e1] bg-white shadow-[0_3px_14px_rgba(24,56,45,0.035)]";
export const sectionTitle = "text-lg font-bold tracking-tight text-[#18382d]";
export const input =
  "w-full rounded-xl border border-[#cedbd1] bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#4f896a] focus:ring-2 focus:ring-[#4f896a]/20";
export const label = "mb-1 block text-sm font-semibold text-[#355646]";
export const errorBox =
  "rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700";
export const successBox =
  "rounded-xl border border-[#cbe3c8] bg-[#f0f8ed] px-3 py-2.5 text-sm text-[#28634d]";
