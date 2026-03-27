"use client";

import { useEffect } from "react";

async function waitForPrintableDocument() {
  if (document.readyState !== "complete") {
    await new Promise<void>((resolve) => {
      window.addEventListener("load", () => resolve(), { once: true });
    });
  }

  if ("fonts" in document && "ready" in document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness failures and proceed with the browser default stack.
    }
  }

  const images = Array.from(document.images);

  await Promise.all(
    images.map(async (image) => {
      if (image.complete && image.naturalWidth > 0) {
        return;
      }

      if (typeof image.decode === "function") {
        try {
          await image.decode();
          return;
        } catch {
          // Fall through to the load/error listeners below.
        }
      }

      await new Promise<void>((resolve) => {
        const finish = () => resolve();
        image.addEventListener("load", finish, { once: true });
        image.addEventListener("error", finish, { once: true });
        window.setTimeout(finish, 1500);
      });
    }),
  );

  await new Promise((resolve) => window.setTimeout(resolve, 220));
}

export function PrintOnMount({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    let cancelled = false;

    void (async () => {
      await waitForPrintableDocument();

      if (cancelled) {
        return;
      }

      window.print();
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return null;
}
