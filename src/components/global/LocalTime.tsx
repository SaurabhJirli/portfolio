"use client";

import { useEffect, useState } from "react";

const TIME_ZONE = "Asia/Kolkata";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

/**
 * Live local time for Pune.
 *
 * Kept as a small isolated client island so the rest of the footer stays a
 * server component. The clock is only in the footer — the hero deliberately
 * carries no ticking element.
 *
 * The server and client disagree on the initial value by definition, so
 * `suppressHydrationWarning` is applied to the rendered text rather than
 * deferring the first paint until after hydration.
 */
export default function LocalTime() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    // Reserve the final layout size so ticking in does not shift the footer.
    return (
      <p className="font-mono text-xs tabular-nums text-text-muted">
        <span className="opacity-0">--</span>
      </p>
    );
  }

  return (
    <p className="font-mono text-xs tabular-nums text-text-muted">
      <time dateTime={now.toISOString()} suppressHydrationWarning>
        {dateFormatter.format(now)}
      </time>
      <span aria-hidden="true" className="mx-2">
        &middot;
      </span>
      <time dateTime={now.toISOString()} suppressHydrationWarning>
        {timeFormatter.format(now)}
      </time>
      <span className="ml-2 text-text-muted/80">IST</span>
      <span className="sr-only">India Standard Time, UTC plus 5 hours 30 minutes</span>
    </p>
  );
}
