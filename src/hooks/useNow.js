// src/hooks/useNow.js
import { useEffect, useState } from 'react';

/** Current time in ms, refreshed every `intervalMs` — keeps "Scheduled → Live" style labels fresh. */
export default function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}
