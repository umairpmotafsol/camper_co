"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { createPortal } from "react-dom";
import { MAX_NIGHTS, SHORT_DAY, fmt, isoOf, minNights, monthLabel, nightsBetween, parseDay, plural, todayISO } from "@/lib/hire";
import type { Selection } from "@/lib/types";
import { ArrowLeft, ArrowRight } from "./Icons";

export type DateRangeHandle = { open: () => void };

type Props = {
  value: Selection;
  onChange: (sel: Selection) => void;
  /** Nights already booked. A stay can end on one of these days but not run through it. */
  held?: ReadonlySet<string>;
  /** Show the calendar key and a loading line while availability is fetched. */
  availability?: "loading" | "ready";
  ref?: Ref<DateRangeHandle>;
  className?: string;
};

const MOBILE = 760;
type DayState = "ok" | "past" | "short" | "long" | "held" | "blocked";

/**
 * Pick-up and Return fields that open a one-month calendar. Choose a pick-up day, then a
 * return day, and it closes by itself. On small screens the calendar is a bottom sheet.
 */
export function DateRangeField({ value, onChange, held, availability, ref, className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ y: 0, m: 0 });
  const [hover, setHover] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const fromBtn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  const { from, to } = value;

  function show() {
    const t = parseDay(from ?? todayISO());
    setView({ y: t.getUTCFullYear(), m: t.getUTCMonth() });
    setSheet(window.innerWidth <= MOBILE);
    setHover(null);
    setOpen(true);
  }
  function hide() {
    window.clearTimeout(closeTimer.current);
    setOpen(false);
  }
  useImperativeHandle(ref, () => ({ open: show }));

  // Sit under the fields, or above them if there's no room. The bottom sheet is placed by CSS.
  useLayoutEffect(() => {
    const el = pop.current;
    if (!open || !el || !anchor.current) return;
    const place = () => {
      if (window.innerWidth <= MOBILE) { el.style.left = el.style.top = ""; return; }
      const a = anchor.current!.getBoundingClientRect();
      const left = Math.min(Math.max(12, a.left), window.innerWidth - el.offsetWidth - 12);
      const below = a.bottom + 8;
      const fits = below + el.offsetHeight < window.innerHeight - 8;
      el.style.left = left + "px";
      el.style.top = (fits ? below : Math.max(8, a.top - el.offsetHeight - 8)) + "px";
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, { passive: true });
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place);
    };
  }, [open, view, availability]);

  // Focus the chosen day (or the first free one) when it opens.
  useEffect(() => {
    if (!open) return;
    pop.current?.querySelector<HTMLButtonElement>(".is-start, .rp-day:not([disabled])")?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { hide(); fromBtn.current?.focus(); }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!pop.current?.contains(t) && !anchor.current?.contains(t)) hide();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const t0 = open ? todayISO() : "";

  function runsThroughHeld(start: string, end: string) {
    if (!held?.size) return false;
    for (let d = parseDay(start); isoOf(d) < end; d.setUTCDate(d.getUTCDate() + 1)) {
      if (held.has(isoOf(d))) return true;
    }
    return false;
  }

  function stateOf(s: string): DayState {
    if (s < t0) return "past";
    const choosingEnd = from && !to && s > from;
    if (choosingEnd) {
      const n = nightsBetween(from, s);
      if (n < minNights(from)) return "short";
      if (n > MAX_NIGHTS) return "long";
      if (runsThroughHeld(from, s)) return "blocked";
      return "ok";
    }
    if (held?.has(s)) return "held";
    return "ok";
  }

  function pick(s: string) {
    if (!from || to || s <= from) {
      onChange({ from: s, to: null });
      return;
    }
    onChange({ from, to: s });
    closeTimer.current = window.setTimeout(() => setOpen(false), 220);
  }

  function hint() {
    if (!from) return "Choose your pick-up day";
    if (!to) return `Now your return day · min. ${plural(minNights(from), "night")}`;
    return plural(nightsBetween(from, to), "night");
  }

  function calendar() {
    const now = parseDay(t0);
    const atStart = view.y === now.getUTCFullYear() && view.m === now.getUTCMonth();
    const lead = (new Date(Date.UTC(view.y, view.m, 1, 12)).getUTCDay() + 6) % 7;
    const count = new Date(Date.UTC(view.y, view.m + 1, 0, 12)).getUTCDate();
    const end = to ?? (from && hover && hover > from && stateOf(hover) === "ok" ? hover : null);
    const move = (n: number) => {
      const x = new Date(Date.UTC(view.y, view.m + n, 1, 12));
      setView({ y: x.getUTCFullYear(), m: x.getUTCMonth() });
    };
    const why: Partial<Record<DayState, string>> = {
      past: ", in the past",
      short: from ? `, under the ${minNights(from)}-night minimum` : "",
      long: ", over 28 nights",
      held: ", already booked",
      blocked: ", your stay would run into booked nights",
    };

    const days = Array.from({ length: count }, (_, i) => {
      const s = isoOf(new Date(Date.UTC(view.y, view.m, i + 1, 12)));
      const st = stateOf(s);
      const cls = [
        "rp-day",
        s === from && "is-start",
        s === end && "is-end",
        from && end && s > from && s < end && "is-between",
        s === t0 && "is-today",
        held?.has(s) && "is-held",
        st !== "ok" && "is-off",
      ].filter(Boolean).join(" ");
      return (
        <button
          key={s}
          type="button"
          className={cls}
          disabled={st !== "ok"}
          aria-pressed={s === from || s === to ? true : undefined}
          aria-label={fmt(s, { weekday: "long", day: "numeric", month: "long" }) + (why[st] ?? "")}
          onClick={() => pick(s)}
          onMouseEnter={() => from && !to && setHover(s)}
        >
          {i + 1}
        </button>
      );
    });

    return (
      <>
        <div className="rp-head">
          <button type="button" className="rp-arrow" aria-label="Previous month" disabled={atStart} onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          <p className="rp-title">{monthLabel(view.y, view.m)}</p>
          <button type="button" className="rp-arrow" aria-label="Next month" onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </div>
        {availability === "loading" ? (
          <p className="rp-loading">Checking which nights are free…</p>
        ) : (
          <div className="rp-grid">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <b key={i}>{d}</b>)}
            {Array.from({ length: lead }, (_, i) => <span key={"x" + i} />)}
            {days}
          </div>
        )}
        {availability && (
          <p className="rp-legend" aria-hidden="true">
            <span><i /> Free</span>
            <span><i className="lg-sel" /> Your dates</span>
            <span><i className="lg-held" /> Booked</span>
          </p>
        )}
        <div className="rp-foot">
          <p className="rp-info" aria-live="polite">{hint()}</p>
          {from && (
            <button type="button" className="rp-clear" onClick={() => onChange({ from: null, to: null })}>
              Clear
            </button>
          )}
        </div>
      </>
    );
  }

  const toggle = () => (open ? hide() : show());
  const nights = from && to ? nightsBetween(from, to) : 0;

  return (
    <>
      <div className={("dates " + className).trim()} ref={anchor}>
        <button type="button" className="field-btn" ref={fromBtn} aria-haspopup="dialog" aria-expanded={open} onClick={toggle}>
          <span className="field-label">Pick-up</span>
          <span className={"field-value" + (from ? "" : " is-empty")}>{from ? fmt(from, SHORT_DAY) : "Add date"}</span>
        </button>
        <button type="button" className="field-btn" aria-haspopup="dialog" aria-expanded={open} onClick={toggle}>
          <span className="field-label">{nights ? `Return · ${plural(nights, "night")}` : "Return"}</span>
          <span className={"field-value" + (to ? "" : " is-empty")}>{to ? fmt(to, SHORT_DAY) : "Add date"}</span>
        </button>
      </div>
      {open &&
        createPortal(
          <>
            {sheet && <div className="rp-backdrop" onClick={hide} />}
            <div className="rp" role="dialog" aria-label="Choose your hire dates" ref={pop} onMouseLeave={() => setHover(null)}>
              {calendar()}
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
