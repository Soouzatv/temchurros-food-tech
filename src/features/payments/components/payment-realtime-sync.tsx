"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { getBrowserClient } from "@/lib/supabase/client";

interface PaymentRealtimeSyncProps {
  storeId?: string;
  orderId?: string;
  fallbackPollMs?: number;
}

export function PaymentRealtimeSync({
  storeId,
  orderId,
  fallbackPollMs = 0,
}: PaymentRealtimeSyncProps) {
  const router = useRouter();
  const refreshTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const supabase = getBrowserClient();
    const scope = orderId ?? storeId ?? "global";
    const channel = supabase.channel(`temchurros-payment-live:${scope}`);

    const scheduleRefresh = () => {
      if (refreshTimeoutRef.current) {
        window.clearTimeout(refreshTimeoutRef.current);
      }

      refreshTimeoutRef.current = window.setTimeout(() => {
        router.refresh();
      }, 250);
    };

    if (orderId) {
      channel
        .on("postgres_changes", {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `id=eq.${orderId}`,
        }, scheduleRefresh)
        .on("postgres_changes", {
          event: "*",
          schema: "public",
          table: "payments",
          filter: `order_id=eq.${orderId}`,
        }, scheduleRefresh)
        .on("postgres_changes", {
          event: "*",
          schema: "public",
          table: "order_status_history",
          filter: `order_id=eq.${orderId}`,
        }, scheduleRefresh);
    } else if (storeId) {
      channel
        .on("postgres_changes", {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `store_id=eq.${storeId}`,
        }, scheduleRefresh)
        .on("postgres_changes", {
          event: "*",
          schema: "public",
          table: "payments",
          filter: `store_id=eq.${storeId}`,
        }, scheduleRefresh)
        .on("postgres_changes", {
          event: "*",
          schema: "public",
          table: "order_status_history",
          filter: `store_id=eq.${storeId}`,
        }, scheduleRefresh);
    }

    channel.subscribe();

    const intervalId =
      fallbackPollMs > 0
        ? window.setInterval(scheduleRefresh, fallbackPollMs)
        : null;

    return () => {
      if (intervalId) {
        window.clearInterval(intervalId);
      }

      if (refreshTimeoutRef.current) {
        window.clearTimeout(refreshTimeoutRef.current);
      }

      void supabase.removeChannel(channel);
    };
  }, [fallbackPollMs, orderId, router, storeId]);

  return null;
}
