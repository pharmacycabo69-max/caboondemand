import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 text-slate-700 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-brand-navy">Administración</h1>
        <nav className="flex gap-2 text-sm font-semibold">
          <Link href="/admin" className="rounded-full bg-slate-100 px-4 py-2 hover:bg-slate-200">Resumen</Link>
          <Link href="/admin/orders" className="rounded-full bg-slate-100 px-4 py-2 hover:bg-slate-200">Pedidos</Link>
        </nav>
      </div>
      {children}
    </main>
  );
}
