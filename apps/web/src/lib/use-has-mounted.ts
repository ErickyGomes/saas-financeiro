"use client";

import { useEffect, useState } from "react";

/**
 * Garante que o primeiro render no cliente coincide com o servidor (sem localStorage).
 * Use em `enabled` do TanStack Query para evitar hydration mismatch.
 */
export function useHasMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}
