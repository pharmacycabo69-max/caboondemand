import type { Metadata } from "next";
import { fitDescription, pageTitle } from "@/lib/seo-text";
import { notFound } from "next/navigation";
import { languageAlternates, pageBySlug, pagesFor } from "@/lib/delivery-i18n";
import { DeliveryLandingView } from "@/components/delivery/DeliveryLandingView";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return pagesFor("es").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = pageBySlug((await params).slug, "es");
  if (!page) return {};
  return {
    title: pageTitle(page.title),
    description: fitDescription(page.description),
    alternates: languageAlternates(page.enPath, page.esPath, "es"),
    openGraph: { title: page.title, description: page.description, url: page.path, locale: "es_MX", images: [{ url: page.image, alt: page.imageAlt }] },
  };
}

export default async function DeliveryLandingEs({ params }: { params: Params }) {
  const page = pageBySlug((await params).slug, "es");
  if (!page) notFound();
  return <DeliveryLandingView page={page} />;
}
