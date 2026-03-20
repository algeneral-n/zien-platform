import React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function DataPrefetcher() {
  const queryClient = useQueryClient();

  // helpers to reduce rate-limit risks
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const safePrefetch = async (opts) => {
            try {
              return await queryClient.prefetchQuery(opts);
            } catch (err) {
              const msg = String(err?.message || err);
              // simple backoff on 429/rate limit or network issues
              if (/rate limit/i.test(msg) || /429/.test(msg) || /network error/i.test(msg)) {
                await sleep(1500 + Math.floor(Math.random()*600));
                try { return await queryClient.prefetchQuery(opts); } catch { return; }
              }
              return; // swallow non-critical errors for prefetch
            }
          };

  React.useEffect(() => {
    const prefetchCriticalData = async () => {
      try {
        // Skip if prefetch ran recently (5 min window) or already in progress
        // Cross-tab throttle using localStorage lock (60s TTL)
        const LOCK_KEY = 'B44_PREFETCH_LOCK';
        const now = Date.now();
        const lastLock = Number(localStorage.getItem(LOCK_KEY) || 0);
        if (now - lastLock < 600 * 1000) return; // 10 min lock across tabs
        localStorage.setItem(LOCK_KEY, String(now));

        if (window.__B44_PREFETCH_IN_PROGRESS) return;
        if (window.__B44_PREFETCH_DONE && Date.now() - window.__B44_PREFETCH_DONE < 15 * 60 * 1000) return; // 15 min window
        window.__B44_PREFETCH_IN_PROGRESS = true;

        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          window.__B44_PREFETCH_IN_PROGRESS = false;
          return;
        }
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          window.__B44_PREFETCH_IN_PROGRESS = false;
          return;
        }
        const cachedEmail = (typeof window !== 'undefined' && window.__B44_USER_EMAIL) ? window.__B44_USER_EMAIL : null;
        let email = cachedEmail;
        if (!email) {
          const u = await base44.auth.me();
          email = u?.email;
        }

        if (email) {

          // Only prefetch if not already cached
          if (!queryClient.getQueryData(['invoices', email])) {
            await safePrefetch({
              queryKey: ['invoices', email],
              queryFn: () => base44.entities.Invoice.filter({ created_by: email }, '-updated_date', 60),
              staleTime: 5 * 60 * 1000
            });
            await sleep(600);
          }

          if (!queryClient.getQueryData(['companies', email])) {
            await safePrefetch({
              queryKey: ['companies', email],
              queryFn: () => base44.entities.Company.filter({ admin_email: email }, '-updated_date', 50),
              staleTime: 10 * 60 * 1000
            });
            await sleep(600);
          }

          // Skipping contracts and payments prefetch to reduce API pressure
          // You can re-enable later if needed with higher intervals


          // notifications are handled by RealtimeNotificationEngine; skip prefetch to reduce API calls
        }

        window.__B44_PREFETCH_DONE = Date.now();
      } catch (error) {
        console.log('Prefetch failed:', error);
      } finally {
        window.__B44_PREFETCH_IN_PROGRESS = false;
      }
    };

    // Start prefetching after a slightly longer delay to avoid burst at mount
    const timer = setTimeout(prefetchCriticalData, 3000);
    return () => clearTimeout(timer);
  }, [queryClient]);

  return null;
}