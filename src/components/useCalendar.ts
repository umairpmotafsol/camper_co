"use client";

import { useEffect, useState } from "react";
import { getCalendar } from "@/lib/api";

/** The nights already booked for one van. `ready` is false until the answer is back. */
export function useCalendar(slug: string) {
  const [held, setHeld] = useState<{ slug: string; nights: Set<string> } | null>(null);
  useEffect(() => {
    let live = true;
    getCalendar(slug).then((c) => live && setHeld({ slug, nights: new Set(c.held) }));
    return () => { live = false; };
  }, [slug]);
  const ready = held?.slug === slug;
  return { held: ready ? held.nights : undefined, ready };
}
