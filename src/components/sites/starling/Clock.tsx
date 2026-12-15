"use client";

import { useEffect, useState } from "react";

const format = (timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(new Date());

/** Live hh:mm in the given time zone. */
export function Clock({ timeZone, className }: { timeZone: string; className?: string }) {
  const [time, setTime] = useState(() => format(timeZone));

  useEffect(() => {
    const tick = () => setTime(format(timeZone));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  return (
    <time className={className} suppressHydrationWarning>
      {time}
    </time>
  );
}
