"use client";

import { useEffect, useState } from "react";
import { listVans, type VanWithAvailability } from "@/lib/api";
import type { DateRange } from "@/lib/types";

/** Which vans are free for a range. Null until dates are chosen and the answer is back. */
export function useAvailability(range: DateRange | null) {
  const [result, setResult] = useState<{ key: string; vans: VanWithAvailability[] } | null>(null);
  const key = range ? `${range.from}/${range.to}` : "";

  useEffect(() => {
    if (!range) return;
    let live = true;
    listVans(range).then((r) => live && setResult({ key, vans: r.vans }));
    return () => { live = false; };
    // The key carries the range.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!range || result?.key !== key) return null;
  return new Map(result.vans.map((v) => [v.slug, v.available]));
}
