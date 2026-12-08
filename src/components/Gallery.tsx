"use client";

import Image from "next/image";
import { useState, ViewTransition } from "react";
import type { Van } from "@/lib/types";
import { photo, vanPhotoName } from "@/lib/vans";
import { ArrowLeft, ArrowRight } from "./Icons";

export function Gallery({ van }: { van: Van }) {
  const [n, setN] = useState(1);
  const go = (to: number) => setN(((to - 1 + van.photos) % van.photos) + 1);

  return (
    <div
      className="gallery"
      aria-roledescription="gallery"
      aria-label={`Photos of ${van.name}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(n - 1);
        if (e.key === "ArrowRight") go(n + 1);
      }}
    >
      {/* The van's card photo grows into this one when you open it from the fleet. */}
      <ViewTransition name={vanPhotoName(van.slug)} share="van-photo" default="none">
        <div className="gallery-main">
          <Image src={photo(van, n)} alt={`${van.name}, photo ${n} of ${van.photos}`} fill priority sizes="(max-width: 1000px) 100vw, 760px" />
          <button className="g-nav g-prev" type="button" aria-label="Previous photo" onClick={() => go(n - 1)}><ArrowLeft /></button>
          <button className="g-nav g-next" type="button" aria-label="Next photo" onClick={() => go(n + 1)}><ArrowRight /></button>
          <span className="g-count">{n} / {van.photos}</span>
        </div>
      </ViewTransition>
      <div className="thumbs">
        {Array.from({ length: van.photos }, (_, i) => (
          <button key={i} type="button" aria-pressed={n === i + 1} aria-label={`Show photo ${i + 1}`} onClick={() => setN(i + 1)}>
            <Image src={photo(van, i + 1)} alt="" fill sizes="150px" />
          </button>
        ))}
      </div>
    </div>
  );
}
