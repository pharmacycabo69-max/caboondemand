"use client";

// Small client components that fire one GA4 event when a server-rendered page mounts.
import { useEffect, useRef } from "react";
import { track, type AnalyticsItem } from "@/lib/analytics";

export function TrackViewItem({ item }: { item: AnalyticsItem }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    track.viewItem(item);
  }, [item]);
  return null;
}

export function TrackViewItemList({ listName, items }: { listName: string; items: AnalyticsItem[] }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    track.viewItemList(listName, items);
  }, [listName, items]);
  return null;
}

export function TrackSearch({ term, sensitive = false }: { term: string; sensitive?: boolean }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current || !term) return;
    sent.current = true;
    track.search(term, sensitive);
  }, [term, sensitive]);
  return null;
}

/** Fired on the success page with data verified on the server (paid Stripe session). */
export function TrackPurchase({ transactionId, totalCents, shippingCents, items }: { transactionId: string; totalCents: number; shippingCents: number; items: AnalyticsItem[] }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    track.purchase(transactionId, totalCents, items, shippingCents);
  }, [transactionId, totalCents, shippingCents, items]);
  return null;
}
