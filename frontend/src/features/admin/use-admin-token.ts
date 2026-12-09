"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "masahat-amal:admin-token";

/**
 * The admin token, kept in sessionStorage: it is gone when the tab closes.
 * `ready` is false until we have read storage, so the page never flashes the login form.
 */
export function useAdminToken() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Reading browser storage must happen after mount, so this setState is intended.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToken(sessionStorage.getItem(STORAGE_KEY));
    setReady(true);
  }, []);

  const login = useCallback((value: string) => {
    sessionStorage.setItem(STORAGE_KEY, value);
    setToken(value);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setToken(null);
  }, []);

  return { token, ready, login, logout };
}
