import type { Metadata } from "next";
import { configStatus, stripeMode } from "@/lib/admin/config-status";
import { catalogHealth } from "@/lib/admin/catalog-health";
import { store } from "@/config/store";
import { deliveryPages } from "@/config/delivery-pages";

export const metadata: Metadata = { title: "Resumen" };
export const dynamic = "force-dynamic";

const n = (v: number) => v.toLocaleString("en-US");
const usd = (c: number) => `$${(c / 100).toFixed(2)}`;

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="mb-3 text-lg font-semibold text-brand-navy">{title}</h2>
      {children}
    </section>
  );
}

function Counts({ rows }: { rows: [string, number][] }) {
  return (
    <ul className="space-y-1 text-sm">
      {rows.map(([k, v]) => (
        <li key={k} className="flex justify-between gap-4">
          <span>{k}</span>
          <span className="font-mono">{n(v)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function AdminHome() {
  const checks = configStatus(process.env);
  const health = catalogHealth();
  const mode = stripeMode(process.env.STRIPE_SECRET_KEY);
  const areas = [...new Set(checks.map((c) => c.area))];

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-2">
      <Card title="Integraciones">
        <p className="mb-3 text-sm text-slate-500">Solo indica si cada variable está puesta en Vercel; nunca muestra su valor.</p>
        {areas.map((area) => (
          <div key={area} className="mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">{area}</h3>
            <ul className="mt-1 space-y-1 text-sm">
              {checks
                .filter((c) => c.area === area)
                .map((c) => (
                  <li key={c.name} className="flex items-start gap-2">
                    <span aria-label={c.ok ? "OK" : "Falta"} className={c.ok ? "text-emerald-600" : "text-amber-600"}>
                      {c.ok ? "●" : "○"}
                    </span>
                    <span>
                      <span className="font-medium">{c.name}</span> <span className="text-slate-500">· {c.detail}</span>
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </Card>

      <Card title="Catálogo">
        <p className="text-sm">
          {n(health.total)} productos · {n(health.sellable)} se pueden pagar en línea · {n(health.withPhoto)} con foto
        </p>
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-xs uppercase text-slate-400">
            <tr>
              <th className="py-1">Departamento</th>
              <th className="py-1 text-right">Total</th>
              <th className="py-1 text-right">Pagables</th>
              <th className="py-1 text-right">Con foto</th>
            </tr>
          </thead>
          <tbody>
            {health.depts.map((d) => (
              <tr key={d.slug} className="border-t border-slate-100">
                <td className="py-1">
                  <a className="underline" href={`/shop?d=${d.slug}`}>{d.name}</a>
                </td>
                <td className="py-1 text-right font-mono">{n(d.total)}</td>
                <td className="py-1 text-right font-mono">{n(d.sellable)}</td>
                <td className="py-1 text-right font-mono">{n(d.withPhoto)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-sm">
          Experiencias: {health.experiences.total}, {health.experiences.withBooking} con enlace de anticipo.
        </p>
      </Card>

      <Card title="Catálogo propio (fuentes y verificación)">
        <p className="mb-3 text-sm">
          {n(health.own.total)} productos · {n(health.own.withSupplier)} con proveedor · {n(health.own.verified)} con precio verificado
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <h3 className="text-xs font-semibold uppercase text-slate-400">Estado</h3>
            <Counts rows={health.own.byStatus} />
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase text-slate-400">Base del precio</h3>
            <Counts rows={health.own.byPriceBasis} />
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase text-slate-400">Derechos de foto</h3>
            <Counts rows={health.own.byImageRights} />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Se actualiza con <code>npm run catalog:import</code>. &quot;market_reference&quot; = precio de referencia + margen, sin costo de proveedor todavía.
        </p>
      </Card>

      <Card title="Reglas de la tienda">
        <ul className="space-y-1 text-sm">
          <li>Margen general: ×{store.priceMarkup}</li>
          <li>Pedido mínimo: {usd(store.minimumOrderCents)}</li>
          <li>
            Envío: {usd(store.deliveryFeeCents)}, gratis desde {usd(store.freeDeliveryFromCents)}
          </li>
          <li>Horario: {store.hours}</li>
          <li>Entrega: {store.deliveryTime}; se agenda hasta {store.maxDaysAhead} días antes</li>
          <li>Zonas: {store.zones.join(", ")}</li>
          <li>Pagos con tarjeta: {mode === "missing" ? "sin configurar" : `Stripe en modo ${mode}`}</li>
        </ul>
        <p className="mt-3 text-xs text-slate-500">Se editan en src/config/store.ts (con PR y despliegue), no desde aquí.</p>
        <h3 className="mt-4 text-xs font-semibold uppercase text-slate-400">Páginas de servicio</h3>
        <ul className="mt-1 flex flex-wrap gap-2 text-sm">
          {deliveryPages.map((p) => (
            <li key={p.slug}>
              <a className="underline" href={`/delivery/${p.slug}`}>{p.name}</a>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
