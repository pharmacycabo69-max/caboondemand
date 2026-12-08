import type { Metadata } from "next";
import Link from "next/link";
import { getOrderSource } from "@/lib/admin/sources";
import type { OrderPage } from "@/lib/admin/ports";

export const metadata: Metadata = { title: "Pedidos" };
export const dynamic = "force-dynamic";

const money = (cents: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
const when = (iso: string) =>
  new Date(iso).toLocaleString("es-MX", { timeZone: "America/Mazatlan", dateStyle: "medium", timeStyle: "short" });

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ after?: string }> }) {
  const { after } = await searchParams;
  const source = getOrderSource();
  if (!source) {
    return <p className="mt-6">Stripe no está configurado: no hay pedidos con tarjeta. Los pedidos por WhatsApp no pasan por el sitio.</p>;
  }

  let page: OrderPage;
  try {
    page = await source.listOrders({ limit: 25, after: after?.startsWith("cs_") ? after : undefined });
  } catch (err) {
    console.error("admin orders:", err);
    return <p className="mt-6 text-red-700">No se pudieron leer los pedidos de {source.name}. Revisa la llave de Stripe en Vercel.</p>;
  }

  return (
    <div className="mt-6">
      <p className="text-sm text-slate-500">
        Pedidos pagados o completados con tarjeta, leídos de {source.name} (solo lectura, los más recientes primero). Los pedidos por
        WhatsApp no aparecen aquí.
      </p>
      {page.orders.length === 0 && <p className="mt-6">Todavía no hay pedidos.</p>}
      <ul className="mt-4 space-y-4">
        {page.orders.map((o) => {
          const wa = o.customer.phone.replace(/\D/g, "");
          return (
            <li key={o.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="font-semibold text-brand-navy">
                  {money(o.totalCents, o.currency)} · {o.customer.name || "Sin nombre"}
                  {!o.live && <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">PRUEBA</span>}
                  {o.paymentStatus !== "paid" && (
                    <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs">{o.paymentStatus}</span>
                  )}
                </div>
                <div className="text-sm text-slate-500">{when(o.createdAt)}</div>
              </div>
              <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                {o.delivery.when && (
                  <div>
                    <dt className="inline text-slate-500">Cuándo: </dt>
                    <dd className="inline">{o.delivery.when}</dd>
                  </div>
                )}
                {o.delivery.address && (
                  <div>
                    <dt className="inline text-slate-500">Dirección: </dt>
                    <dd className="inline">{o.delivery.address}</dd>
                  </div>
                )}
                {o.customer.phone && (
                  <div>
                    <dt className="inline text-slate-500">Teléfono: </dt>
                    <dd className="inline">{o.customer.phone}</dd>
                  </div>
                )}
                {o.customer.email && (
                  <div>
                    <dt className="inline text-slate-500">Correo: </dt>
                    <dd className="inline">{o.customer.email}</dd>
                  </div>
                )}
                {o.delivery.fee && (
                  <div>
                    <dt className="inline text-slate-500">Envío: </dt>
                    <dd className="inline">{o.delivery.fee}</dd>
                  </div>
                )}
                {o.ageConfirmed && (
                  <div>
                    <dt className="inline text-slate-500">Alcohol: </dt>
                    <dd className="inline">mayoría de edad confirmada, pedir ID</dd>
                  </div>
                )}
                {o.delivery.notes && (
                  <div className="sm:col-span-2">
                    <dt className="inline text-slate-500">Notas: </dt>
                    <dd className="inline">{o.delivery.notes}</dd>
                  </div>
                )}
              </dl>
              {o.items.length > 0 && (
                <ul className="mt-3 border-t border-slate-100 pt-2 text-sm">
                  {o.items.map((i, k) => (
                    <li key={k} className="flex justify-between gap-4">
                      <span>
                        {i.quantity} × {i.description}
                      </span>
                      <span className="font-mono">{money(i.amountCents, o.currency)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
                {wa && (
                  <a className="text-emerald-700 underline" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp al cliente
                  </a>
                )}
                {o.paymentUrl && (
                  <a className="underline" href={o.paymentUrl} target="_blank" rel="noopener noreferrer">
                    Ver pago en Stripe
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {page.nextCursor && (
        <Link href={`/admin/orders?after=${page.nextCursor}`} className="mt-6 inline-block rounded-full bg-brand-navy px-5 py-2 font-semibold text-white">
          Más antiguos →
        </Link>
      )}
    </div>
  );
}
