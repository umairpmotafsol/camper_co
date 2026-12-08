"use client";

import { useEffect, useRef, useState } from "react";

/** Background video with a pause button. Starts paused for people who ask for less motion. */
export function HeroVideo({ src, poster }: { src: string; poster: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) v.pause();
    else v.play().catch(() => {});
  }, []);

  return (
    <>
      <video
        ref={video}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={poster}
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src={src} type="video/mp4" />
      </video>
      <button
        className="vid-btn"
        type="button"
        data-state={playing ? "playing" : "paused"}
        aria-label={playing ? "Pause background video" : "Play background video"}
        onClick={() => (video.current?.paused ? video.current.play() : video.current?.pause())}
      >
        <svg className="i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>
        <svg className="i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
      </button>
    </>
  );
}
